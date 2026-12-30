import json
T=dict(Mirel=("This is {} here.",["Mirel","Meerul","Meeril","Mirrul"]),Ganz=("So Mrs. {} comes over.",["Gahnz","Gants","Gahnts","Gonts"]),Bubbe=("It's fine, {}, really.",["Bubbe","Bubby","Bubbie","Buhbee"]),Ettie=("Hello, {}, it's me.",["Ettie","Etty"]),Leibish=("Look, {} is here.",["Leibish","Laybish"]),Fraidy=("Look, {} is here.",["Fraidy","Fraydee"]),Lululeh=("{}! Are you there?",["Lululeh","Lulu-leh","Loo-loo-leh"]),Zaidy=("And your {} came.",["Zaidy","Zaydee"]),Ima=("Don't tell {} now.",["Ima","Eema"]),kugel=("There's a {} on the table.",["kugel","koogle","kuggle"]))
J=[dict(name=f'{k}-{s}',voice='l5b',text=c.format(k),said=c.format(s),least=0) for k,(c,S) in T.items() for s in S]
json.dump(J,open('names-jobs.json','w')); print(len(J))
