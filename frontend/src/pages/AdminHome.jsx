import React, { useEffect, useState } from 'react';
import {
  Users,
  Stethoscope,
  Building2,
  Award,
  Ambulance,
  BarChart3,
  Trash2,
  Plus,
  Image as ImageIcon,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { toast } from 'react-toastify';
import api from '../services/api';
import StarRating from '../components/StarRating';
import ImageUploader from '../components/ImageUploader';

export default function AdminHome() {
  const [activeTab, setActiveTab] = useState('doctors');
  const [doctors, setDoctors] = useState([]);
  const [users, setUsers] = useState([]);
  const [hospitals, setHospitals] = useState([]);
  const [specializations, setSpecializations] = useState([]);
  const [ambulances, setAmbulances] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [doctorStats, setDoctorStats] = useState([]);

  // Hospital Form & Gallery Modal
  const [hospForm, setHospForm] = useState({
    name: '',
    city: '',
    address: '',
    phone: '',
    email: '',
    facilities: '',
    description: '',
    coverImageUrl: '',
  });
  const [galleryHospital, setGalleryHospital] = useState(null);
  const [galleryCaption, setGalleryCaption] = useState('');

  // Specialization Form
  const [specName, setSpecName] = useState('');

  // Ambulance Form
  const [ambForm, setAmbForm] = useState({
    vehicleNumber: '',
    type: 'NORMAL',
    driverName: '',
    driverPhone: '',
    city: '',
  });

  const loadAll = async () => {
    try {
      const [docRes, userRes, hospRes, specRes, ambRes, bookRes, statRes] = await Promise.all([
        api.get('/doctors/all'),
        api.get('/auth/all'),
        api.get('/hospitals/all'),
        api.get('/specializations/all'),
        api.get('/api/ambulances/all'),
        api.get('/api/ambulances/bookings/all'),
        api.get('/appointments/doctors-availability-summary'),
      ]);
      setDoctors(Array.isArray(docRes.data) ? docRes.data : []);
      setUsers(Array.isArray(userRes.data) ? userRes.data : []);
      setHospitals(Array.isArray(hospRes.data) ? hospRes.data : []);
      setSpecializations(Array.isArray(specRes.data) ? specRes.data : []);
      setAmbulances(Array.isArray(ambRes.data) ? ambRes.data : []);
      setBookings(Array.isArray(bookRes.data) ? bookRes.data : []);
      setDoctorStats(Array.isArray(statRes.data) ? statRes.data : []);
    } catch (err) {
      console.error('Admin load error:', err);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  // Verify / Unverify Doctor
  const handleToggleVerify = async (doc) => {
    try {
      await api.patch(`/doctors/verify/${doc.id}?verified=${!doc.verified}`);
      toast.success(`Doctor ${!doc.verified ? 'verified' : 'unverified'}.`);
      loadAll();
    } catch {
      toast.error('Failed to update doctor status.');
    }
  };

  // Delete User
  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Delete this user and their associated records?')) return;
    try {
      await api.delete(`/auth/delete/${userId}`);
      toast.success('User deleted.');
      loadAll();
    } catch {
      toast.error('Failed to delete user.');
    }
  };

  // Add / Delete Hospital
  const handleAddHospital = async (e) => {
    e.preventDefault();
    try {
      await api.post('/hospitals/add', hospForm);
      toast.success('Hospital added!');
      setHospForm({
        name: '',
        city: '',
        address: '',
        phone: '',
        email: '',
        facilities: '',
        description: '',
        coverImageUrl: '',
      });
      loadAll();
    } catch {
      toast.error('Failed to add hospital.');
    }
  };

  const handleDeleteHospital = async (id) => {
    if (!window.confirm('Delete this hospital?')) return;
    try {
      await api.delete(`/hospitals/delete/${id}`);
      toast.success('Hospital deleted.');
      loadAll();
    } catch {
      toast.error('Failed to delete hospital.');
    }
  };

  const handleAddGalleryPhoto = async (uploadData) => {
    if (!galleryHospital) return;
    try {
      await api.post(`/hospitals/${galleryHospital.id}/images`, {
        imageUrl: uploadData.url,
        publicId: uploadData.publicId,
        caption: galleryCaption || 'Hospital Facility',
      });
      setGalleryCaption('');
      const refreshed = await api.get(`/hospitals/${galleryHospital.id}`);
      setGalleryHospital(refreshed.data);
      loadAll();
    } catch {
      toast.error('Failed to attach photo to hospital gallery.');
    }
  };

  const handleDeleteGalleryPhoto = async (imageId) => {
    if (!galleryHospital) return;
    try {
      await api.delete(`/hospitals/${galleryHospital.id}/images/${imageId}`);
      const refreshed = await api.get(`/hospitals/${galleryHospital.id}`);
      setGalleryHospital(refreshed.data);
      loadAll();
    } catch {
      toast.error('Failed to remove photo.');
    }
  };

  // Add / Delete Specialization
  const handleAddSpecialization = async (e) => {
    e.preventDefault();
    if (!specName.trim()) return;
    try {
      await api.post('/specializations/add', { name: specName.trim() });
      toast.success('Specialization added!');
      setSpecName('');
      loadAll();
    } catch {
      toast.error('Failed to add specialization.');
    }
  };

  const handleDeleteSpecialization = async (id) => {
    if (!window.confirm('Delete this specialization?')) return;
    try {
      await api.delete(`/specializations/delete/${id}`);
      toast.success('Specialization deleted.');
      loadAll();
    } catch {
      toast.error('Failed to delete specialization.');
    }
  };

  // Add Ambulance
  const handleAddAmbulance = async (e) => {
    e.preventDefault();
    try {
      await api.post('/api/ambulances/add', ambForm);
      toast.success('Ambulance registered!');
      setAmbForm({ vehicleNumber: '', type: 'NORMAL', driverName: '', driverPhone: '', city: '' });
      loadAll();
    } catch {
      toast.error('Failed to add ambulance.');
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-extrabold text-slate-900">HealSync Admin Control Center</h1>
        <p className="text-sm text-slate-500">
          Manage doctors, hospital photo galleries, specializations, ambulances &amp; platform analytics
        </p>
      </div>

      {/* Tabs */}
      <div className="mb-6 flex flex-wrap gap-2 rounded-xl border border-slate-200 bg-white p-1.5 shadow-sm">
        {[
          { id: 'doctors', label: `Doctors (${doctors.length})`, icon: Stethoscope },
          { id: 'hospitals', label: `Hospitals & Galleries (${hospitals.length})`, icon: Building2 },
          { id: 'specializations', label: `Specializations (${specializations.length})`, icon: Award },
          { id: 'ambulances', label: `Ambulances (${ambulances.length})`, icon: Ambulance },
          { id: 'users', label: `All Users (${users.length})`, icon: Users },
          { id: 'analytics', label: 'Analytics', icon: BarChart3 },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-bold transition ${
                activeTab === tab.id
                  ? 'bg-brand-600 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Icon className="h-4 w-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: DOCTORS */}
      {activeTab === 'doctors' && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {doctors.map((doc) => (
            <div key={doc.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-start gap-3">
                <img
                  src={
                    doc.profileImageUrl ||
                    `https://ui-avatars.com/api/?name=${encodeURIComponent(
                      `${doc.firstName} ${doc.lastName}`
                    )}&background=059669&color=fff&size=96`
                  }
                  alt={doc.firstName}
                  className="h-14 w-14 rounded-full object-cover"
                />
                <div className="min-w-0 flex-1">
                  <h3 className="truncate font-bold text-slate-900">
                    Dr. {doc.firstName} {doc.lastName}
                  </h3>
                  <p className="text-xs font-semibold text-brand-600">{doc.specialization}</p>
                  <p className="text-xs text-slate-500">
                    {doc.hospital || 'No hospital'} &bull; Fee: ₹{doc.consultationFee ?? 500}
                  </p>
                  <div className="mt-1">
                    <StarRating rating={doc.averageRating} totalReviews={doc.totalReviews} />
                  </div>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${
                    doc.verified ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                  }`}
                >
                  {doc.verified ? (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5" /> Verified
                    </>
                  ) : (
                    <>
                      <XCircle className="h-3.5 w-3.5" /> Hidden
                    </>
                  )}
                </span>
                <button
                  onClick={() => handleToggleVerify(doc)}
                  className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-slate-800"
                >
                  {doc.verified ? 'Unverify' : 'Approve & Show'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 2: HOSPITALS & GALLERIES */}
      {activeTab === 'hospitals' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <form onSubmit={handleAddHospital} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">Add New Hospital</h2>
            <input
              type="text"
              required
              placeholder="Hospital Name"
              value={hospForm.name}
              onChange={(e) => setHospForm({ ...hospForm, name: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              type="text"
              required
              placeholder="City (e.g., Pune)"
              value={hospForm.city}
              onChange={(e) => setHospForm({ ...hospForm, city: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              type="text"
              required
              placeholder="Street Address"
              value={hospForm.address}
              onChange={(e) => setHospForm({ ...hospForm, address: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                placeholder="Phone"
                value={hospForm.phone}
                onChange={(e) => setHospForm({ ...hospForm, phone: e.target.value })}
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="email"
                placeholder="Email"
                value={hospForm.email}
                onChange={(e) => setHospForm({ ...hospForm, email: e.target.value })}
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <input
              type="text"
              placeholder="Facilities (comma-separated: ICU, 24/7 Lab, Pharmacy)"
              value={hospForm.facilities}
              onChange={(e) => setHospForm({ ...hospForm, facilities: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
            <textarea
              rows={2}
              placeholder="Hospital Description"
              value={hospForm.description}
              onChange={(e) => setHospForm({ ...hospForm, description: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
            <div>
              <ImageUploader
                folder="hospitals"
                label={hospForm.coverImageUrl ? 'Cover Uploaded ✓' : 'Upload Cover Photo'}
                onUploaded={(data) => setHospForm({ ...hospForm, coverImageUrl: data.url })}
              />
            </div>
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-brand-600 py-2.5 text-sm font-bold text-white hover:bg-brand-700"
            >
              <Plus className="h-4 w-4" /> Add Hospital
            </button>
          </form>

          <div className="space-y-4 lg:col-span-2">
            {hospitals.map((h) => (
              <div
                key={h.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center"
              >
                <div className="flex items-center gap-4">
                  <img
                    src={
                      h.coverImageUrl ||
                      'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=300&q=80'
                    }
                    alt={h.name}
                    className="h-16 w-24 rounded-xl object-cover"
                  />
                  <div>
                    <h3 className="font-bold text-slate-900">{h.name}</h3>
                    <p className="text-xs text-slate-500">
                      {h.address}, {h.city}
                    </p>
                    <p className="mt-1 text-xs font-semibold text-brand-600">
                      {h.images?.length || 0} Gallery Photos
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setGalleryHospital(h)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-brand-50 px-3 py-2 text-xs font-bold text-brand-700 hover:bg-brand-100"
                  >
                    <ImageIcon className="h-4 w-4" /> Photos
                  </button>
                  <button
                    onClick={() => handleDeleteHospital(h.id)}
                    className="rounded-lg bg-rose-50 p-2 text-rose-600 hover:bg-rose-100"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: SPECIALIZATIONS */}
      {activeTab === 'specializations' && (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <form onSubmit={handleAddSpecialization} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">Add Specialization</h2>
            <input
              type="text"
              required
              placeholder="e.g., Cardiology, Pediatrics"
              value={specName}
              onChange={(e) => setSpecName(e.target.value)}
              className="mt-3 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
            <button
              type="submit"
              className="mt-4 w-full rounded-xl bg-brand-600 py-2.5 text-sm font-bold text-white hover:bg-brand-700"
            >
              Add Specialization
            </button>
          </form>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:col-span-2">
            {specializations.map((s) => (
              <div
                key={s.id}
                className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm"
              >
                <span className="font-semibold text-slate-800">{s.name}</span>
                <button
                  onClick={() => handleDeleteSpecialization(s.id)}
                  className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: AMBULANCES */}
      {activeTab === 'ambulances' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <form onSubmit={handleAddAmbulance} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">Register Ambulance</h2>
            <input
              type="text"
              required
              placeholder="Vehicle Number (e.g., MH-12-AB-1234)"
              value={ambForm.vehicleNumber}
              onChange={(e) => setAmbForm({ ...ambForm, vehicleNumber: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
            <select
              value={ambForm.type}
              onChange={(e) => setAmbForm({ ...ambForm, type: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="NORMAL">NORMAL</option>
              <option value="ICU">ICU</option>
              <option value="OXYGEN">OXYGEN</option>
            </select>
            <input
              type="text"
              required
              placeholder="Driver Name"
              value={ambForm.driverName}
              onChange={(e) => setAmbForm({ ...ambForm, driverName: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="Driver Phone"
              value={ambForm.driverPhone}
              onChange={(e) => setAmbForm({ ...ambForm, driverPhone: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="City"
              value={ambForm.city}
              onChange={(e) => setAmbForm({ ...ambForm, city: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
            <button
              type="submit"
              className="w-full rounded-xl bg-brand-600 py-2.5 text-sm font-bold text-white hover:bg-brand-700"
            >
              Add Ambulance
            </button>
          </form>

          <div className="space-y-4 lg:col-span-2">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {ambulances.map((a) => (
                <div key={a.id} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900">{a.vehicleNumber}</span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                        a.available ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                      }`}
                    >
                      {a.available ? 'Available' : 'Booked'}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600">
                    Type: <strong>{a.type}</strong> &bull; Driver: {a.driverName}
                  </p>
                </div>
              ))}
            </div>

            {bookings.length > 0 && (
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <h3 className="mb-3 text-sm font-bold uppercase text-slate-500">Recent Dispatch Log</h3>
                <div className="space-y-2 text-xs">
                  {bookings.slice(0, 8).map((b) => (
                    <div key={b.id} className="flex justify-between rounded-lg bg-slate-50 p-2.5">
                      <span>
                        <strong>{b.patientName}</strong> ({b.ambulance?.vehicleNumber}): {b.pickupLocation} &rarr;{' '}
                        {b.dropLocation}
                      </span>
                      <span className="font-bold text-brand-700">{b.status}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 5: ALL USERS */}
      {activeTab === 'users' && (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="px-4 py-3 font-semibold text-slate-900">
                    {u.firstName} {u.lastName}
                  </td>
                  <td className="px-4 py-3 text-slate-600">{u.email}</td>
                  <td className="px-4 py-3">
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-700">
                      {u.role}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {u.role !== 'ADMIN' && (
                      <button
                        onClick={() => handleDeleteUser(u.id)}
                        className="rounded-lg bg-rose-50 p-1.5 text-rose-600 hover:bg-rose-100"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB 6: ANALYTICS */}
      {activeTab === 'analytics' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-bold text-slate-900">Doctor Appointment Distribution</h2>
          {doctorStats.length === 0 ? (
            <p className="text-sm text-slate-500">No appointment statistics available yet.</p>
          ) : (
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={doctorStats.map((s) => ({
                    name: s.doctorName,
                    Confirmed: s.confirmed,
                    Pending: s.pending,
                    Cancelled: s.cancelled,
                  }))}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="Confirmed" stackId="a" fill="#10b981" />
                  <Bar dataKey="Pending" stackId="a" fill="#f59e0b" />
                  <Bar dataKey="Cancelled" stackId="a" fill="#ef4444" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      )}

      {/* HOSPITAL PHOTO GALLERY MODAL */}
      {galleryHospital && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-bold text-slate-900">
                Photo Gallery — {galleryHospital.name}
              </h3>
              <button
                onClick={() => setGalleryHospital(null)}
                className="text-xs font-bold text-slate-500 hover:text-slate-900"
              >
                Close
              </button>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-3">
              <input
                type="text"
                placeholder="Photo caption (e.g., ICU Wing, Reception)"
                value={galleryCaption}
                onChange={(e) => setGalleryCaption(e.target.value)}
                className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <ImageUploader
                folder="hospitals"
                label="Upload Photo"
                onUploaded={handleAddGalleryPhoto}
              />
            </div>

            <div className="mt-5 grid max-h-80 grid-cols-2 gap-3 overflow-y-auto sm:grid-cols-3">
              {(galleryHospital.images || []).length === 0 ? (
                <p className="col-span-full text-center text-xs text-slate-400">
                  No gallery photos uploaded yet.
                </p>
              ) : (
                galleryHospital.images.map((img) => (
                  <div key={img.id} className="group relative overflow-hidden rounded-xl border border-slate-200">
                    <img src={img.imageUrl} alt={img.caption} className="h-28 w-full object-cover" />
                    <button
                      onClick={() => handleDeleteGalleryPhoto(img.id)}
                      className="absolute right-1.5 top-1.5 rounded-lg bg-rose-600 p-1 text-white opacity-90 hover:opacity-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                    {img.caption && (
                      <p className="truncate bg-white px-2 py-1 text-[11px] font-medium text-slate-700">
                        {img.caption}
                      </p>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}