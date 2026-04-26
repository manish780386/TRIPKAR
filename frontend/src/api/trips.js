import { apiGet, apiPost, apiPatch, apiDelete } from "../store/axios";

// Trips
export const fetchTrips      = ()        => apiGet("/trips/");
export const fetchTrip       = (id)      => apiGet(`/trips/${id}/`);
export const createTrip      = (data)    => apiPost("/trips/", data);
export const updateTrip      = (id, d)   => apiPatch(`/trips/${id}/`, d);
export const deleteTrip      = (id)      => apiDelete(`/trips/${id}/`);
export const saveItinerary   = (id, d)   => apiPost(`/trips/${id}/save_itinerary/`, d);
export const fetchBudget     = (id)      => apiGet(`/trips/${id}/budget/`);

// Chat / AI
export const sendChatMessage    = (message, history, tripId = null) =>
  apiPost("/chat/message/", { message, history, trip_id: tripId });

export const generateItinerary  = (params) => apiPost("/chat/generate/", params);
export const fetchChatHistory   = (tripId)  => apiGet(`/chat/history/${tripId}/`);

// Auth
export const loginUser    = (data) => apiPost("/auth/login/", data);
export const registerUser = (data) => apiPost("/auth/register/", data);
export const fetchProfile = ()     => apiGet("/auth/me/");
export const updateProfile= (data) => apiPatch("/auth/me/", data);

// Payments
export const createOrder  = (plan, tripId = null) =>
  apiPost("/payments/create-order/", { plan, trip_id: tripId });
export const verifyPayment = (data) => apiPost("/payments/verify/", data);