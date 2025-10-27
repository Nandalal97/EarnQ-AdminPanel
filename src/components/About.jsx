import React from 'react'
import { Link } from 'react-router-dom'
const About = () => {
  return (
    <>
    <div className="wrap-content" id="content">
        <div className="container-fluid">
        <Link to="/" className='backBtn'><i className="fas fa-long-arrow-alt-left"></i></Link>
            <section>
                <div className="row g-2">
                    <div className="col-12 col-md-3">
                        <div className="future-card p-3">
                            <h5>Heading</h5>
                            <p>Lorem ipsum dolor sit amet.</p>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    </div>
    </>
  )
}

export default About