from build import *
now=datetime.now(timezone.utc)
def issue(number,author=1,**changes):
    values={k:(v[0] if isinstance(v,list) else 'A test of the local parser') for k,v in fields.items()}
    values.update(changes)
    body=''.join(f'### {k}\n\n{v}\n\n' for k,v in values.items())+'### Confirmation\n\n- [x] '+confirm
    return dict(number=number,user=dict(id=author,type='User'),labels=[dict(name='review')],created_at=now.isoformat(),updated_at=now.isoformat(),body=body)
assert len(export([issue(1),issue(2),issue(3,2)],now))==2
assert export([issue(1),issue(2,Outcome='Setup failed')],now)[0]['outcome']=='Setup failed'
assert not export([issue(1,Project='fake'),issue(2,Outcome='wrong'),issue(3)|dict(body=''),issue(4)|dict(labels=[dict(name='review'),dict(name='excluded')])],now)
assert not export([issue(1)],now+timedelta(days=91))
assert not export([issue(1,Affiliation=fields['Affiliation'][1])],now)[0]['independent']
assert all(x['repo'] in projects and x['url'].startswith('https://') for x in json.loads(Path('docs/notes.json').read_text()))
print('Review parser tests passed')
for x in json.loads(Path('docs/github.json').read_text()):
    assert x['repo'] in projects and x['url'].startswith('https://github.com/'+x['repo']+'/issues/')
    assert x['status'] in ('Positive','Mixed','Negative') and isinstance(x['account'],int)
    assert x['os'] in fields['Platform'] and x['task'] in fields['Task']
print('GitHub sources passed')

assert export([issue(1)],now)[0]['rating']==5
catalog=json.loads(Path('docs/catalog.json').read_text())
assert len(projects)==len(catalog)==200 and set(projects)==set(catalog)
assert all(type(v['mac']) is bool and v['stars']>=0 for v in catalog.values())
assert list(v['stars'] for v in catalog.values())==sorted((v['stars'] for v in catalog.values()),reverse=True)
# Comments, labeling and edits cannot extend an old issue's eligibility.
assert not export([issue(2)|dict(created_at=(now-timedelta(days=90)).isoformat())],now)
assert export([issue(2)|dict(created_at=(now-timedelta(days=89)).isoformat())],now)
