import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { MapPin, Phone, Mail, CheckCircle2, ArrowLeft, IndianRupee } from 'lucide-react';
import api from '../services/api';
import StarRating from '../components/StarRating';

export default function HospitalDetailPage() {
  const { id } = useParams();
  const [hospital, setHospital] = useState(null);
  const [doctors, setDoctors] = useState([]);
  const [activePhoto, setActivePhoto] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadHospital = async () => {
      setLoading(true);
      try {
        const [hospRes, docRes] = await Promise.all([
          api.get(`/hospitals/${id}`),
          api.get('/doctors/public/search', { params: { hospitalId: id } }),
        ]);
        const h = hospRes.data;
        setHospital(h);
        setActivePhoto(
          h.coverImageUrl ||
            (h.images && h.images.length > 0 ? h.images[0].imageUrl : '') ||
            'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=1200&q=80'
        );
        setDoctors(Array.isArray(docRes.data) ? docRes.data : []);
      } catch (err) {
        console.error('Error loading hospital details:', err);
      } finally {
        setLoading(false);
      }
    };
    loadHospital();
  }, [id]);

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12">
        <div className="h-80 animate-pulse rounded-2xl bg-slate-200" />
      </div>
    );
  }

  if (!hospital) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12 text-center">
        <p className="text-lg font-semibold text-slate-700">Hospital not found.</p>
        <Link to="/" className="mt-3 inline-block text-sm font-semibold text-brand-600 hover:underline">
          Back to Home
        </Link>
      </div>
    );
  }

  const gallery = [
    ...(hospital.coverImageUrl ? [{ id: 'cover', imageUrl: hospital.coverImageUrl, caption: 'Main Building' }] : []),
    ...(hospital.images || []),
  ];

  const facilityList = hospital.facilities
    ? hospital.facilities.split(',').map((f) => f.trim()).filter(Boolean)
    : [];

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <Link
        to="/"
        className="mb-5 inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-brand-600"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Directory
      </Link>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="h-72 w-full bg-slate-900 sm:h-96">
          <img src={activePhoto} alt={hospital.name} className="h-full w-full object-cover" />
        </div>

        {gallery.length > 1 && (
          <div className="flex gap-3 overflow-x-auto border-b border-slate-100 bg-slate-50 p-4">
            {gallery.map((img, idx) => (
              <button
                key={img.id || idx}
                type="button"
                onClick={() => setActivePhoto(img.imageUrl)}
                className={`h-16 w-24 flex-shrink-0 overflow-hidden rounded-lg border-2 transition ${
                  activePhoto === img.imageUrl ? 'border-brand-600 ring-2 ring-brand-200' : 'border-transparent opacity-75 hover:opacity-100'
                }`}
              >
                <img src={img.imageUrl} alt={img.caption || 'Hospital'} className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        )}

        <div className="p-6 sm:p-8">
          <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">{hospital.name}</h1>

          <div className="mt-3 flex flex-wrap gap-4 text-sm text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-brand-600" />
              {hospital.address ? `${hospital.address}, ` : ''}
              {hospital.city}
            </span>
            {hospital.phone && (
              <span className="inline-flex items-center gap-1.5">
                <Phone className="h-4 w-4 text-brand-600" />
                {hospital.phone}
              </span>
            )}
            {hospital.email && (
              <span className="inline-flex items-center gap-1.5">
                <Mail className="h-4 w-4 text-brand-600" />
                {hospital.email}
              </span>
            )}
          </div>

          {hospital.description && (
            <p className="mt-4 text-sm leading-relaxed text-slate-700">{hospital.description}</p>
          )}

          {facilityList.length > 0 && (
            <div className="mt-6">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Available Facilities
              </h2>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {facilityList.map((fac, i) => (
                  <span
                    key={i}
                    className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" /> {fac}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="mt-8">
        <h2 className="mb-4 text-xl font-bold text-slate-900">
          Specialists at {hospital.name} ({doctors.length})
        </h2>
        {doctors.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500">
            No doctors listed for this hospital yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {doctors.map((doc) => (
              <Link
                key={doc.id}
                to={`/doctors/${doc.id}`}
                className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-brand-300"
              >
                <div className="flex items-center gap-3.5">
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
                  <div>
                    <p className="font-bold text-slate-900">
                      Dr. {doc.firstName} {doc.lastName}
                    </p>
                    <p className="text-xs font-semibold text-brand-600">{doc.specialization}</p>
                    <div className="mt-1">
                      <StarRating rating={doc.averageRating} totalReviews={doc.totalReviews} />
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <span className="inline-flex items-center text-sm font-extrabold text-slate-900">
                    <IndianRupee className="h-3.5 w-3.5" />
                    {doc.consultationFee ?? 500}
                  </span>
                  <span className="block text-[11px] text-brand-600">View &amp; Book</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}