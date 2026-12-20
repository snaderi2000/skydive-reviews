"""Create a GitHub issue form and export a minimal public dataset."""
import json, subprocess, sys
from pathlib import Path
from datetime import datetime, timedelta, timezone

REPO = 'snaderi2000/skydive-reviews'
projects = json.loads(Path('docs/projects.json').read_text())
fields = {
    'Project': projects,
    'Platform': ['macOS','Windows','Linux','Android','Other'],
    'Task': ['General','Browsing','Coding','Documents and data','Creative work','Setup','Voice','Desktop automation','Other'],
    'Version and model': 'Include the version and model if known, or enter Unknown.',
    'Overall, how satisfied are you with this product?': ['5 - Very satisfied','4 - Satisfied','3 - Neutral','2 - Dissatisfied','1 - Very dissatisfied'],
    'Outcome': ['Finished unaided','Finished with help','Partly worked','Did not finish','Setup failed'],
    'Would you choose it again over your usual method for this task?': ['Yes','Unsure','No'],
    'Used on another day for a real task?': ['Yes','No','Too early to tell'],
    'What happened?': 'What did you like or dislike about using this product? Describe your latest experience in 15 to 700 characters. Include any intervention or setup failure. No private information.',
    'Affiliation': ['Independent user','Contributor, employee or other affiliate'],
}
confirm = 'I personally attempted this within the past 30 days and agree to publish this report.'
def yaml_lines(obj, indent=0):
    pad = ' ' * indent
    for key, value in (obj.items() if isinstance(obj,dict) else ((None,v) for v in obj)):
        prefix = pad + (key+':' if key else '-')
        if isinstance(value,(list,dict)):
            yield prefix
            yield from yaml_lines(value, indent+2)
        else:
            yield prefix+' '+json.dumps(value)

def form():
    body = [{'type':'markdown','attributes':{'value':'Your answers and GitHub username are public. One review per account per project. Edits keep the original date. Submit a new review after a fresh attempt to replace the previous one. Keep the [Review] prefix.'}}]
    for name, choices in fields.items():
        dropdown = isinstance(choices, list)
        opts = {'options':choices} if dropdown else {'description':choices}
        kind = 'dropdown' if dropdown else ('textarea' if name=='What happened?' else 'input')
        body.append({'type':kind,'attributes':{'label':name,**opts},'validations':{'required':True}})
    body.append({'type':'checkboxes','attributes':{'label':'Confirmation','options':[{'label':confirm,'required':True}]}})
    obj = {'name':'Review a project','description':'Rate your experience with an open-source Skydive project.','title':'[Review] ','labels':['review'],'body':body}
    Path('.github/ISSUE_TEMPLATE/review.yml').write_text('\n'.join(yaml_lines(obj))+'\n')

def export(issues,now):
    result = {}
    for x in sorted(issues,key=lambda i:(i['created_at'],i['number'])):
        labels = {v['name'] for v in x['labels']}
        if 'pull_request' in x or 'review' not in labels or 'excluded' in labels or not x.get('user') or x['user']['type']!='User':
            continue
        if not 0 <= (now.date()-datetime.fromisoformat(x['created_at']).date()).days < 90:
            continue
        parts = ('\n'+(x['body'] or '').replace('\r','')).split('\n### ')[1:]
        pairs = [p.partition('\n') for p in parts]
        if [a for a,_,v in pairs] != [*fields,'Confirmation']:
            continue
        *answers,check = [v.strip() for a,_,v in pairs]
        if check.lower() != '- [x] '+confirm.lower():
            continue
        if any(a not in opts for a,opts in zip(answers,fields.values()) if isinstance(opts,list)):
            continue
        repo,os,task,setup,rating,outcome,again,repeat,detail,role = answers
        if not 15<=len(detail)<=700 or not 1<=len(setup)<=140 or detail=='_No response_':
            continue
        result[(x['user']['id'],repo)] = dict(rating=int(rating[0]),account=x["user"]["id"],repo=repo,os=os,task=task,setup=setup,outcome=outcome,again=again,repeat=repeat,detail=detail,independent=role=='Independent user',number=x['number'],date=x['created_at'][:10],timestamp=x['created_at'])
    return sorted(result.values(),key=lambda row:row['date'],reverse=True)

if __name__=='__main__':
    if sys.argv[1:]==['form']:
        form()
    else:
        pages = json.loads(subprocess.check_output(['gh','api','--paginate','--slurp',f'repos/{REPO}/issues?state=all&labels=review&per_page=100']))
        rows = export([x for page in pages for x in page],datetime.now(timezone.utc))
        Path('docs/reviews.json').write_text(json.dumps(rows))
        print(len(rows),'valid reports')
