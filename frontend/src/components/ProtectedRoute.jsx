import React from 'react';
import { Navigate } from 'react-router-dom';
import { getCurrentUser } from '../services/api';

function ProtectedRoute({ children, adminOnly = false }) {
    const user = getCurrentUser();

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    if (adminOnly && user.role !== 'ADMIN') {
        return <Navigate to="/dashboard" replace />;
    }

    return children;
}

export default ProtectedRoute;
