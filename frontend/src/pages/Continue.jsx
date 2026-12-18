import { Button } from '@/components/ui/button'
import { ArrowLeft, ArrowRight, Check, CircleDashed, Eye, EyeOff, LockKeyhole, Mail, Sparkles } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useState } from 'react';
import { businessApi } from '@/lib/api';
import { Loader2 } from 'lucide-react';


const Continue = () =>{
    const navigate = useNavigate()
    const [checkingBusiness, setCheckingBusiness] = useState(false);
    const [error, setError] = useState("");

    const handleBusinessSetup = async()=>{
      try{
        setCheckingBusiness(true);
        setError("");
        const response = await businessApi.getMyBusinesses();
        if(response.business && response.business.length >0){
          navigate("/mybusiness",{replace:true});
        }else{
          navigate("/createbusiness",{replace:true})
        }
      }catch(error){
        setError(err.message || "Unable to check your business.");
      }finally{
        setCheckingBusiness(false)
      }
    };


    return(
    <div>
        <div className='mt-10 ml-20'>
            <Link to="/" className="relative inline-flex w-fit items-center gap-2.5 text-2xl font-extrabold tracking-tight" aria-label="QueueX home">
            <span className="flex size-10 items-center justify-center rounded-xl bg-white/15"><ArrowLeft className="size-6" /></span>
            QueueX
        </Link>

        </div>
          <main className="flex min-h-screen items-center justify-center bg-[#f8fafc] px-4 py-12 text-slate-900 sm:px-6">
    <section aria-labelledby="continue-title" className="w-full max-w-5xl">
      <header className="mb-10 text-center sm:mb-12">
        <h1 id="continue-title" className="text-3xl font-semibold tracking-tight sm:text-4xl md:text-5xl">
          How will you use QueueX?
        </h1>
        <p className="mt-4 text-base font-light text-slate-500 sm:text-lg md:text-xl">
          You’re signed in. Choose one to continue.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2 ">
        <article className="flex min-h-64 flex-col rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-lg hover:shadow-indigo-900/5 motion-reduce:transform-none motion-reduce:transition-none sm:p-8">
          <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">I’m a customer</h2>
          <p className="mt-4 flex-1 text-base leading-7 text-slate-500 sm:text-lg">
            Find queues, take a token and track your turn.
          </p>
          <Button onClick={()=>navigate("/customer")} type="button" className="mt-6 h-12 w-full rounded-xl bg-indigo-600 text-base font-semibold text-white hover:bg-indigo-700 sm:h-14">
            Continue as customer
          </Button>
        </article>

        <article className="flex min-h-64 flex-col rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-lg hover:shadow-indigo-900/5 motion-reduce:transform-none motion-reduce:transition-none sm:p-8">
          <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">I own a business</h2>
          <p className="mt-4 flex-1 text-base leading-7 text-slate-500 sm:text-lg">
            Set up your business, create queues and call customers.
          </p>
          {/* <Button onClick={()=>navigate("/createbusiness")} type="button" className="mt-6 h-12 w-full rounded-xl bg-indigo-600 text-base font-semibold text-white hover:bg-indigo-700 sm:h-14">
            Set up my business
          </Button> */}
          <Button
          onClick={handleBusinessSetup}
          disable = {checkingBusiness}
          type="button"
          className="mt-6 h-12 w-full rounded-xl bg-indigo-600 text-base font-semibold text-white hover:bg-indigo-700 sm:h-14"
          >
            {checkingBusiness ?(
              <>
              <Loader2 className='mr-2 size-4 animate-spin'/>
              Checking business..
              </>
            ):(
              "Set up Business"
            )}
          </Button>
        </article>
      </div>
    </section>
    {error && (
  <p className="mt-5 text-center text-sm text-red-600">
    {error}
  </p>
  )}
  </main>

    </div>
    )} 

export default Continue;
