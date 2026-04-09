import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Trash2, CheckCircle2, Clock, ShieldAlert } from 'lucide-react';
import toast from 'react-hot-toast';

const BugList = () => {
    const [bugs, setBugs] = useState([]);
    const [loading, setLoading] = useState(true);

    // Get user info and token from local storage
    const user = JSON.parse(localStorage.getItem('user'));
    const token = localStorage.getItem('token');

    // 1. Fetch all bugs with the Auth Header
    const fetchBugs = async () => {
        try {
            const config = {
                headers: { 'x-auth-token': token }
            };
            const res = await axios.get('http://localhost:5000/api/bugs', config);
            setBugs(res.data);
            setLoading(false);
        } catch (err) {
            console.error("Error fetching bugs:", err);
            setLoading(false);
        }
    };

    // 2. Update status (Authorized)
    const updateStatus = async (id, newStatus) => {
    try {
        const config = { headers: { 'x-auth-token': token } };

        // 1. Send the update to the server
        const res = await axios.patch(
            `http://localhost:5000/api/bugs/${id}`, 
            { status: newStatus }, 
            config
        );

        // 2. Success notification
        toast.success(`Status updated to ${newStatus}`);

        // 3. Update the local state so the UI changes instantly 
        // without waiting for a full fetchBugs() re-download
        setBugs(prevBugs => 
            prevBugs.map(bug => bug._id === id ? res.data : bug)
        );

    } catch (err) {
        toast.error(err.response?.data?.msg || "Failed to update status");
        // Optional: refresh to revert UI to the correct DB state if it fails
        fetchBugs(); 
    }
};

    // 3. Delete a bug (Only works if user.role === 'Admin')
    const deleteBug = async (id) => {
    if (window.confirm("Are you sure?")) {
        try {
            const config = { headers: { 'x-auth-token': token } };
            
            // 1. Wait for the server to finish deleting
            await axios.delete(`http://localhost:5000/api/bugs/${id}`, config);
            
            // 2. Show the toast
            toast.success("Bug removed!");

            // 3. CRITICAL: Force the list to refresh from the DB
            fetchBugs(); 

            // OR: Update state manually for an instant UI "snap"
            // setBugs(bugs.filter(bug => bug._id !== id));

        } catch (err) {
            toast.error(err.response?.data?.msg || "Delete failed");
        }
    }
};

    useEffect(() => {
        if (token) fetchBugs();
    }, [token]);

    // 4. Calculate Statistics
    const stats = {
        total: bugs.length,
        open: bugs.filter(b => b.status === 'Open').length,
        critical: bugs.filter(b => b.severity === 'Critical').length,
        resolved: bugs.filter(b => b.status === 'Resolved').length
    };

    if (loading) return <div className="text-center mt-10 font-bold">Loading Dashboard...</div>;

    return (
        <div className="max-w-4xl mx-auto p-4">
            {/* --- DASHBOARD STATS --- */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                <div className="bg-white p-4 rounded-xl shadow-sm border-b-4 border-blue-500">
                    <p className="text-[10px] text-gray-400 uppercase font-black">Total</p>
                    <p className="text-2xl font-black text-gray-800">{stats.total}</p>
                </div>
                <div className="bg-white p-4 rounded-xl shadow-sm border-b-4 border-yellow-500">
                    <p className="text-[10px] text-gray-400 uppercase font-black">Open</p>
                    <p className="text-2xl font-black text-gray-800">{stats.open}</p>
                </div>
                <div className="bg-white p-4 rounded-xl shadow-sm border-b-4 border-red-500">
                    <p className="text-[10px] text-gray-400 uppercase font-black">Critical</p>
                    <p className="text-2xl font-black text-gray-800">{stats.critical}</p>
                </div>
                <div className="bg-white p-4 rounded-xl shadow-sm border-b-4 border-green-500">
                    <p className="text-[10px] text-gray-400 uppercase font-black">Resolved</p>
                    <p className="text-2xl font-black text-gray-800">{stats.resolved}</p>
                </div>
            </div>

            <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-gray-700 flex items-center gap-2">
                    <Clock size={20} /> Active Pipeline
                </h2>
                <div className="text-[11px] bg-blue-50 text-blue-700 px-3 py-1 rounded-full font-bold">
                    LOGGED IN AS: {user?.role}
                </div>
            </div>

            {/* --- BUG LIST --- */}
            <div className="space-y-4">
                {bugs.length === 0 ? (
                    <div className="text-center py-10 bg-white rounded-xl border-2 border-dashed border-gray-200">
                        <CheckCircle2 className="mx-auto text-green-400 mb-2" size={40} />
                        <p className="text-gray-500 font-medium">No active bugs. Great job!</p>
                    </div>
                ) : (
                    bugs.map((bug) => (
                        <div key={bug._id} className="p-5 bg-white border border-gray-200 rounded-2xl shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center hover:border-blue-200 transition-all">
                            <div className="flex-1">
                                <div className="flex items-center gap-3">
                                    <h3 className="font-bold text-gray-900">{bug.title}</h3>
                                    <span className={`text-[10px] px-2 py-0.5 rounded-md font-black uppercase ${
                                        bug.severity === 'Critical' ? 'bg-red-100 text-red-600' : 
                                        bug.severity === 'High' ? 'bg-orange-100 text-orange-600' : 'bg-blue-100 text-blue-600'
                                    }`}>
                                        {bug.severity}
                                    </span>
                                </div>
                                <p className="text-gray-500 mt-1 text-sm leading-relaxed">{bug.description}</p>
                                <p className="text-[11px] text-gray-400 mt-2 font-bold uppercase tracking-tighter">
                                    Reporter: <span className="text-blue-600">{bug.reportedBy}</span>
                                </p>
                            </div>

                            <div className="mt-4 md:mt-0 flex flex-row md:flex-col items-center md:items-end gap-4">
                                <div className="flex flex-col items-start md:items-end gap-1">
                                    <span className="text-[10px] font-bold text-gray-400 uppercase">Status</span>
                                    <select 
                                        value={bug.status} 
                                        onChange={(e) => updateStatus(bug._id, e.target.value)}
                                        className={`text-xs font-bold border rounded-lg px-2 py-1 outline-none ${
                                            bug.status === 'Resolved' ? 'bg-green-50 text-green-700 border-green-200' : 'bg-gray-50 text-gray-600'
                                        }`}
                                    >
                                        <option value="Open">Open</option>
                                        <option value="In-Progress">In-Progress</option>
                                        <option value="Resolved">Resolved</option>
                                        <option value="Closed">Closed</option>
                                    </select>
                                </div>
                                
                                {/* ADMIN ONLY BUTTON */}
                                {user?.role === 'Admin' ? (
                                    <button 
                                        onClick={() => deleteBug(bug._id)}
                                        className="p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-full transition-all"
                                    >
                                        <Trash2 size={18} />
                                    </button>
                                ) : (
                                    <div className="text-gray-200" title="Only Admins can delete">
                                        <ShieldAlert size={18} />
                                    </div>
                                )}
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default BugList;