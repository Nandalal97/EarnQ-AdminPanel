import React from 'react'
import { Link } from 'react-router-dom'

const BottomNav = () => {
  return (
    <>
    <div className="bottom-nav d-md-none">
    <Link to="#"><i className="bi bi-speedometer2"></i>Dashboard</Link>
    <Link to="#"><i className="fas fa-tasks"></i>task</Link>
    <Link to="#"><i className="bi bi-gear"></i>Settings</Link>
    <Link to="#"><i className="bi bi-box-arrow-right"></i>Pests</Link>
  </div>

    </>
  )
}

export default BottomNav