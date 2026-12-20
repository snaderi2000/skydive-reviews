"""Batch transport for a future approved rubric. No live entry point."""
import json
import os
import re
import secrets
import urllib.request
from urllib.error import HTTPError, URLError

MODEL = "gpt-6.2-sol"
ENDPOINT = "/v1/responses"
MAX_OUTPUT = 600


def batch_line(identifier, records, instructions, schema):
    """The caller provides trusted instructions and a strict output schema."""
    if not re.fullmatch(r"[a-zA-Z0-9_-]{1,64}", identifier):
        raise ValueError("Invalid batch identifier")
    if not instructions.strip() or schema.get("type") != "object":
        raise ValueError("Missing rubric or output schema")
    body = {
        "model": MODEL,
        "store": False,
        "instructions": instructions,
        "input": [{"role": "user", "content": json.dumps(records, ensure_ascii=False)}],
        "max_output_tokens": MAX_OUTPUT,
        "tools": [],
        "text": {"format": {"type": "json_schema", "name": "assessment",
                            "strict": True, "schema": schema}},
    }
    return json.dumps({"custom_id": identifier, "method": "POST",
                       "url": ENDPOINT, "body": body}, ensure_ascii=False).encode() + b"\n"


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None


def _post(path, content_type, data):
    if path not in ("/v1/files", "/v1/batches"):
        raise ValueError("Unexpected endpoint")
    key = os.environ.get("OPENAI_API_KEY", "").strip()
    if not key:
        raise RuntimeError("Missing environment secret")
    request = urllib.request.Request(
        "https://api.openai.com" + path, data=data,
        headers={"Authorization": "Bearer " + key, "Content-Type": content_type})
    try:
        with urllib.request.build_opener(NoRedirect()).open(request, timeout=60) as result:
            return json.load(result)
    except HTTPError as error:
        raise RuntimeError(f"OpenAI returned HTTP {error.code}") from None
    except (URLError, OSError, ValueError):
        raise RuntimeError("Request failed. Check batch status before retrying.") from None


def _submit(lines):
    """Internal transport only. No workflow or command calls this with real data."""
    if not lines or len(lines) > 50000:
        raise ValueError("Invalid batch size")
    ids = set()
    for line in lines:
        obj = json.loads(line)
        if (obj["url"] != ENDPOINT or obj["method"] != "POST"
                or obj["body"]["model"] != MODEL
                or obj["body"]["max_output_tokens"] != MAX_OUTPUT
                or obj["custom_id"] in ids):
            raise ValueError("Invalid batch request")
        ids.add(obj["custom_id"])
    boundary = secrets.token_hex(24)
    part = ("--" + boundary + '\r\nContent-Disposition: form-data; name="purpose"\r\n\r\nbatch\r\n'
            + "--" + boundary + '\r\nContent-Disposition: form-data; name="file"; filename="input.jsonl"\r\n'
            + "Content-Type: application/jsonl\r\n\r\n").encode()
    data = part + b"".join(lines) + ("\r\n--" + boundary + "--\r\n").encode()
    if len(data) > 190_000_000:
        raise ValueError("Split the input before uploading")
    upload = _post("/v1/files", "multipart/form-data; boundary=" + boundary, data)
    payload = {"input_file_id": upload["id"], "endpoint": ENDPOINT, "completion_window": "24h"}
    return _post("/v1/batches", "application/json", json.dumps(payload).encode())["id"]
