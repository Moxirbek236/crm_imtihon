import React from 'react'
import { Outlet } from 'react-router-dom'

export default function ParentsLayout() {
  return (
    <div>
      <Outlet />
    </div>
  )
}
