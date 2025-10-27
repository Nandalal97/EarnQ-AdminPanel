// components/ReloadButton.jsx

import React from 'react';

const ReloadButton = () => {
  const handleReload = () => {
    window.location.reload(); // Reloads the entire page
  };

  return (
    <span className='px-2 cursor-pointer' onClick={handleReload}>
     <i className="fas fa-sync-alt"></i>
    </span>
  );
};

export default ReloadButton;
