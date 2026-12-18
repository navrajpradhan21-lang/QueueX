import React from 'react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { businessApi } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Loader2 } from 'lucide-react'

const CreateBusiness = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    category: "",
    address: "",
    phone: "",
    openingHours: "9:00 am to 6:00 pm",
  });

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState()
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("")
    // validate before loading
    if (!formData.name.trim() ||
        !formData.category.trim() ||
        !formData.address.trim()) {
      setError("Please fill in all required fields.");
      return;
    }

    try {
      setLoading(true);

      const response = await businessApi.create({
        name: formData.name.trim(),
        category: formData.category.trim(),
        address: formData.address.trim(),
        phone: formData.phone.trim(),
        openingHours: formData.openingHours.trim(),
      });

      if (response.success) {
        navigate("/mybusiness", { replace: true });
      }
    } catch (err) {
      setError(
        err.message || "Unable to create your business. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };


  // Just simple css written 
  const inputClass =
    "mt-2 h-14 w-full rounded-xl border border-slate-300 bg-white px-4 text-base text-slate-900 outline-none transition placeholder:text-slate-500 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";
  return (
    <main className='flex min-h-screen items-center justify-center px-4 py-6 sm:px-6 bg-[#f8fafc] '>
      <section className="w-full max-w-184 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-9">
        {/* <p className='text-base text-slate-500 sm:text-lg'>
          Step 1 of 2:business details.Next your first queue. 
        </p> */}
        {/* Heading */}
        <h1 className='mt-6 text-3xl font-semibold'>
          Create your business
        </h1>

        {/* Success Message */}
         {success && (
          <div className="mt-5 flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            <CheckCircle2 className="mt-0.5 size-5 shrink-0" />
            <div>
              <p className="font-semibold">{success}</p>
              <p className="mt-1">
                Your business details have been saved.
              </p>
            </div>
          </div>
        )}
        {/* Error message */}
        {error && (
          <div className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
            {error}
          </div>
        )}
        {/* form */}
        <form onSubmit={handleSubmit} className='mt-7 space-y-5'>
          {/* Business Name */}
          <div>
            <label htmlFor="name" className='text-base font-medium text-slate-900'>Business name</label>
             <input
              id="name"
              name="name"
              type="text"
              placeholder="City Care Clinic"
              value={formData.name}
              onChange={handleChange}
              className={inputClass}
              required
            />
          </div>
          {/* Category */}
          <div>
            <label htmlFor="category" className='text-base font-medium text-slate-900'>Category</label>
            <input
             id = "category"
             name="category"  
             type="text"
             placeholder="Clinic, bank, restaurant, salon"
             value={formData.category}
             onChange={handleChange}
             className={inputClass}
             required
            />
          </div>
          {/* Address */}
          <div>
            <label htmlFor="address" className='text-base font-medium text-slate-900'>Adress</label>
            <input 
            id='address'
            name='address'
            type="text"
            placeholder='Stree,city'
            value = {formData.address}
            onChange={handleChange}
            className={inputClass}
            required />
          </div>
            {/* Contact phone */}
          <div>
            <label
              htmlFor="phone"
              className="text-base font-medium text-slate-900"
            >
              Contact phone
            </label>

            <input
              id="phone"
              name="phone"
              type="tel"
              placeholder="+91"
              value={formData.phone}
              onChange={handleChange}
              className={inputClass}
            />
          </div>

          {/* Opening hours */}
          <div>
            <label
              htmlFor="openingHours"
              className="text-base font-medium text-slate-900"
            >
              Opening hours
            </label>

            <input
              id="openingHours"
              name="openingHours"
              type="text"
              placeholder="9:00 am to 6:00 pm"
              value={formData.openingHours}
              onChange={handleChange}
              className={inputClass}
            />
          </div>
          {/* Button */}
          <div className='flex items-center justify-between gap-4 pt-0.5'>
            <Button type="button" variant='outline' className='h-14 rounded-xl border-slate-300 px-5 text-base font-medium
            'onClick={()=>navigate(-1)}>Back</Button>
            <Button type="submit" 
            disabled ={loading|| Boolean(success)}
            className="h-14 rounded-xl bg-indigo-600 px-5 text-base font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              {loading?(
                 <>
                  <Loader2 className="mr-2 size-4 animate-spin" />
                  Creating...
                </>
              ):success?(
                "Business created"
              ):(
                 "Create business" 
              )}
            </Button>
          </div>
        </form>
      </section>
    </main>
  )
}

export default CreateBusiness;