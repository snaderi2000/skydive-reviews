"""Find new candidate source links. This never publishes or assigns outcomes."""
import json
import subprocess
import sys
from pathlib import Path

def read(name):
    return json.loads(Path('docs', name+'.json').read_text())

def candidates(repo, seen):
    for resource in ('issues', 'issues/comments'):
        url=f'repos/{repo}/{resource}?state=all&per_page=100&sort=created&direction=desc'
        items=json.loads(subprocess.check_output(['gh','api',url]))
        for row in items:
            if row.get('pull_request') or '/issues/' not in row['html_url']:
                continue
            if row['html_url'] in seen or (row.get('user') or {}).get('type')!='User':
                continue
            if row.get('author_association') not in ('NONE','FIRST_TIMER','FIRST_TIME_CONTRIBUTOR'):
                continue
            yield {'repo':repo,'url':row['html_url'],'date':row['created_at'][:10],
                   'kind':'comment' if '#' in row['html_url'] else 'issue'}

if __name__=='__main__':
    projects=read('projects')
    wanted=sys.argv[1:] or projects
    if not set(wanted)<=set(projects):
        sys.exit('Choose an owner/repository listed in docs/projects.json.')
    seen={x['url'] for x in read('github')+read('notes')}
    for project in wanted:
        for candidate in candidates(project,seen):
            print(json.dumps(candidate))
