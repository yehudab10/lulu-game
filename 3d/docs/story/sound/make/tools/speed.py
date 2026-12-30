import torch,time,sys
torch.set_num_threads(int(sys.argv[1]))
for dt in(torch.bfloat16,torch.float32):
    l=torch.nn.Linear(2048,2048,bias=False).to(dt); 
    for n in(1,4):
        x=torch.randn(n,2048).to(dt); l(x); t=time.time(); [l(x) for _ in range(200)]; print(dt,n,'%.2f ms'%((time.time()-t)*5))
