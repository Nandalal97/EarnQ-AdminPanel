export const getAuthToken = () => {
  const authToken = localStorage.getItem('adminToken');
  return authToken;
};
