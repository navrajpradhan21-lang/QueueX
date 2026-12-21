import { Route,Routes } from 'react-router-dom';
import Home from '@/pages/Home';
import SignIn from '@/pages/SignIn';
import Continue from '@/pages/Continue';
import Customer from '@/pages/Customer';
import CreateBusiness from '@/pages/CreateBusiness';
import Business from '@/pages/Business';
import Queue from '@/pages/Queue';
import MyQueues from '@/pages/MyQueues';

const AppRoutes = () => {
  return (
    <Routes>
        <Route path="/" element={<Home />}/>
        <Route path="/signin" element={<SignIn />} />
        <Route path='/continue' element={<Continue/>}/>
        <Route path='/customer' element={<Customer/>}/>
        <Route path='/createbusiness' element={<CreateBusiness/>}/>
        <Route path='/mybusiness' element={<Business/>}/>
        <Route path='/queues/:businessId' element={<Queue/>}/>
        <Route path='/my-Queues' element={<MyQueues/>}/>
    </Routes>
  )
}

export default AppRoutes;
