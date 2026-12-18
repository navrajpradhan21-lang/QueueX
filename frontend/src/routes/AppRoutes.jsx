import { Route,Routes } from 'react-router-dom';
import Home from '@/pages/Home';
import SignIn from '@/pages/SignIn';
import Continue from '@/pages/Continue';
import Customer from '@/pages/Customer';
import CreateBusiness from '@/pages/CreateBusiness';
import Business from '@/pages/Business';

const AppRoutes = () => {
  return (
    <Routes>
        <Route path="/" element={<Home />}/>
        <Route path="/signin" element={<SignIn />} />
        <Route path='/continue' element={<Continue/>}/>
        <Route path='/customer' element={<Customer/>}/>
        <Route path='/createbusiness' element={<CreateBusiness/>}/>
        <Route path='/mybusiness' element={<Business/>}/>
        <Route path='/cus' element={<CreateBusiness/>}/>
        

    </Routes>
  )
}

export default AppRoutes;
