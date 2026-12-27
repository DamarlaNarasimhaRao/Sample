import glob, json
jobs = [json.load(open(f)) for f in glob.glob('out/job*.json')]
peak = max(sum(1 for o in jobs if o['start'] <= j['start'] < o['end']) for j in jobs)
first = min(j['start'] for j in jobs)
rep = {'jobs_finished': len(jobs), 'frames': len(glob.glob('out/f*.png')), 'most_running_at_once': peak,
       'different_machines': len({j['machine'] for j in jobs}),
       'last_job_started_after_s': max(j['start'] for j in jobs) - first,
       'total_s': max(j['end'] for j in jobs) - first}
json.dump(rep, open('result/report.json', 'w'), indent=2)
print(rep)
