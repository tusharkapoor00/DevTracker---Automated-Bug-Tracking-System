import toast from 'react-hot-toast';
import React, { useState } from 'react';
import axios from 'axios';

const BugForm = () => {
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        severity: 'Medium',
        reportedBy: ''
    });

    const handleSubmit = async (e) => {
        e.preventDefault();
        const token = localStorage.getItem('token');
        const config = { headers: { 'x-auth-token': token } };
        try {
            await axios.post('http://localhost:5000/api/bugs', formData, config);
            toast.success('Bug reported successfully! 🐞'); // Beautiful toast
        } catch (err) {
            toast.error('Failed to report bug. Check your connection.');
        }
    };

    return (
        <div className="max-w-md mx-auto mt-10 p-6 bg-white rounded-lg shadow-xl">
            <h2 className="text-2xl font-bold mb-4 text-gray-800">Report a Bug</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
                <input 
                    type="text" 
                    placeholder="Bug Title" 
                    className="w-full p-2 border rounded"
                    onChange={(e) => setFormData({...formData, title: e.target.value})}
                />
                <textarea 
                    placeholder="Description" 
                    className="w-full p-2 border rounded"
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                />
                <select 
                    className="w-full p-2 border rounded"
                    onChange={(e) => setFormData({...formData, severity: e.target.value})}
                >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Critical">Critical</option>
                </select>
                <input 
                    type="text" 
                    placeholder="Your Name" 
                    className="w-full p-2 border rounded"
                    onChange={(e) => setFormData({...formData, reportedBy: e.target.value})}
                />
                <button type="submit" className="w-full bg-blue-600 text-white p-2 rounded hover:bg-blue-700">
                    Submit Bug
                </button>
            </form>
        </div>
    );
};

export default BugForm;