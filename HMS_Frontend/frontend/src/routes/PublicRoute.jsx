import React from 'react'
import { useContext } from 'react'
import { AuthContext } from '../context/AuthContext'
import { Navigate } from 'react-router-dom'

const Publicroute = ({children}) => {
  const {isLoggedIn, loading} = useContext(AuthContext)
  
  if (loading) {
    return null
  }
  
  return !isLoggedIn ? (
    children
  ) : (
    <Navigate to ='/' />
  )
}

export default Publicroute