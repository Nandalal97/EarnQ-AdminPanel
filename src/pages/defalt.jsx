import React, { useEffect, useState } from 'react';
import API from '../utils/axios';
import {useNavigate } from 'react-router-dom';

const Default = () => {
    const navigate = useNavigate();
 

    

    return (
        <>
            <div className="wrap-content" id="content">
                <div className="container-fluid">
                  
                    <section>
                        <div className="future-card p-3">
                            <h5 className='text-lg mb-3'>default Layout</h5>

                        </div>
                    </section>
                </div>
            </div>
        </>
    );
};

export default Default;
