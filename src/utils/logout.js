export const logoutAdmin = (navigate) => {
  localStorage.removeItem('adminToken');
  localStorage.removeItem('adminRole');
  navigate('/login');
};
