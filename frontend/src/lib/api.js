const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '')

async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    credentials: 'include',
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers,
    },
  })
  const data = await response.json().catch(() => ({}))

  if (!response.ok || data.success === false) {
    const error = new Error(data.message || `Request failed (${response.status})`)
    error.status = response.status;
    error.data = data;
    throw error
  }

  return data
}

export const authApi = {
  login: (idToken) => request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ idToken }),
  }),
  currentUser: () => request('/api/auth/me'),
  logout: () => request('/api/auth/logout', { method: 'POST' }),
}

export const businessApi = {
  create:(businessData)=>
    request("/api/business/create",{
      method:"POST",
      body:JSON.stringify(businessData),
    }),

    getMyBusinesses:()=>
      request("/api/business/me"),

    update:(businessId, updates) =>
      request(`/api/business/${businessId}`, {
        method: "PATCH",
        body: JSON.stringify(updates),
      }),

    getAll:()=>
      request("/api/business/allbusinesses")
};


export const serviceApi = {
  // get individual service by id (PUBLIC)
  getbyservicesId:(serviceId)=>
    request(`/api/service/${serviceId}`),
  // get all the services offered by business
  getBybusiness:(businessId)=>
    request(`/api/service/business/${businessId}`),

  // create service 
  create:(businessId,serviceData)=>
    request(`/api/service/business/${businessId}`,{
      method:"POST",
      body:JSON.stringify(serviceData)
    }),
  // update service
  update:(businessId,serviceId,serviceData)=>
    request(`/api/service/business/${businessId}/${serviceId}`,{
      method:"PATCH",
      body:JSON.stringify(serviceData)
    }),
  //remove
  remove:(businessId ,serviceId)=>
    request(`/api/business/${businessId}/${serviceId}`,{
      method:"DELETE",
    }),  

};

export const queueApi = {
  create:(data)=>
    request("/api/queues/create",{
      method:"POST",
      body:JSON.stringify(data)
    }),
  
  join:(queueId)=>
    request(`/api/queues/${queueId}/join`,{
      method:"POST",
    }), 
    
  // Customer: get active queues for a business
  getByBusiness:(businessId)=>
    request(`/api/queues/business/${businessId}`),  

  getMine: () =>
    request("/api/queues/mine"),

  hideHistoryTicket: (ticketId) =>
    request(`/api/queues/tickets/${ticketId}/history`, { method: "DELETE" }),

  clearMyHistory: () =>
    request("/api/queues/mine/history", { method: "DELETE" }),


  // All the queues created by owner 
  getMyQueues:(businessId)=>
    request(`/api/queues/my/${businessId}`),

  getQueueCustomers: (queueId) =>
    request(`/api/queues/${queueId}/customers`),

  pause:(queueId)=>
    request(`/api/queues/${queueId}/pause`,{
      method:"PATCH",
    }),

  resume:(queueId)=>
    request(`/api/queues/${queueId}/resume`,{
      method:"PATCH",
    }),

  
  callNext: (queueId) =>
    request(`/api/queues/${queueId}/next`, {
      method: "PATCH",
    }),

  complete: (queueId) =>
    request(`/api/queues/${queueId}/complete`, {
      method: "PATCH",
    }),

  cancelTicket: (ticketId) =>
    request(`/api/queues/tickets/${ticketId}/cancel`, {
      method: "PATCH",
    }),  


};

