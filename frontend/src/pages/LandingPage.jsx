import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  MapPin,
  Stethoscope,
  Building2,
  IndianRupee,
  Clock,
  Award,
  ArrowRight,
  Ambulance,
} from 'lucide-react';
import api from '../services/api';
import StarRating from '../components/StarRating';

export default function LandingPage({ user }) {
  const navigate = useNavigate();
  const [doctors, setDoctors] = useState([]);
  const [hospitals, setHospitals] = useState([]);
  const [specializations, setSpecializations] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedSpec, setSelectedSpec] = useState('');
  const [cityFilter, setCityFilter] = useState('');
  const [minRating, setMinRating] = useState('');

  const fetchData = async (specId = '', city = '', rating = '') => {
    setLoading(true);
    try {
      const params = {};
      if (specId) params.specializationId = specId;
      if (city.trim()) params.city = city.trim();
      if (rating) params.minRating = rating;

      const [docRes, hospRes, specRes] = await Promise.all([
        api.get('/doctors/public/search', { params }),
        api.get('/hospitals/all'),
        api.get('/specializations/all'),
      ]);

      setDoctors(Array.isArray(docRes.data) ? docRes.data : []);
      setHospitals(Array.isArray(hospRes.data) ? hospRes.data : []);
      setSpecializations(Array.isArray(specRes.data) ? specRes.data : []);
    } catch (err) {
      console.error('Error loading public directory:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchData(selectedSpec, cityFilter, minRating);
  };

  const handleBookClick = (doctorId) => {
    if (!user) {
      navigate('/login');
    } else if (user.role === 'PATIENT') {
      navigate(`/patient-home?doctorId=${doctorId}`);
    } else {
      navigate(`/doctors/${doctorId}`);
    }
  };

  return (
    <div>
      {/* Hero Banner */}
      <section className="bg-gradient-to-br from-emerald-900 via-brand-800 to-teal-900 py-14 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="max-w-3xl">
            <span className="inline-block rounded-full bg-white/15 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-emerald-100">
              Verified Doctors &bull; Transparent Fees &bull; Instant Booking
            </span>
            <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-5xl">
              Book Trusted Specialists Across Leading Hospitals
            </h1>
            <p className="mt-4 text-base text-emerald-100 sm:text-lg">
              Compare doctor qualifications, verified patient ratings, and consultation fees up front—pay online or at the clinic.
            </p>
          </div>

          {/* Search Filter Bar */}
          <form
            onSubmit={handleSearch}
            className="mt-8 grid grid-cols-1 gap-3 rounded-2xl bg-white p-3 text-slate-800 shadow-xl sm:grid-cols-4"
          >
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5">
              <Stethoscope className="h-5 w-5 text-brand-600" />
              <select
                value={selectedSpec}
                onChange={(e) => setSelectedSpec(e.target.value)}
                className="w-full bg-transparent text-sm font-medium focus:outline-none"
              >
                <option value="">All Specializations</option>
                {specializations.map((spec) => (
                  <option key={spec.id} value={spec.id}>
                    {spec.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5">
              <MapPin className="h-5 w-5 text-brand-600" />
              <input
                type="text"
                placeholder="City (e.g., Pune, Mumbai)"
                value={cityFilter}
                onChange={(e) => setCityFilter(e.target.value)}
                className="w-full bg-transparent text-sm font-medium focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5">
              <Award className="h-5 w-5 text-amber-500" />
              <select
                value={minRating}
                onChange={(e) => setMinRating(e.target.value)}
                className="w-full bg-transparent text-sm font-medium focus:outline-none"
              >
                <option value="">Any Rating</option>
                <option value="4">4.0+ Stars</option>
                <option value="4.5">4.5+ Stars</option>
              </select>
            </div>

            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-brand-700"
            >
              <Search className="h-4 w-4" />
              Search Doctors
            </button>
          </form>

          {/* Emergency Ambulance Quick Strip */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-sm">
            <div className="flex items-center gap-2">
              <Ambulance className="h-5 w-5 text-amber-300" />
              <span>Need urgent medical transport? Request ICU or Normal ambulances 24/7.</span>
            </div>
            <Link
              to={user ? '/patient-home?tab=ambulance' : '/login'}
              className="inline-flex items-center gap-1 font-semibold text-amber-300 hover:underline"
            >
              Book Ambulance <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Doctors Grid */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Featured Specialists</h2>
            <p className="text-sm text-slate-500">
              {doctors.length} verified doctor{doctors.length === 1 ? '' : 's'} available
            </p>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-64 animate-pulse rounded-2xl bg-slate-200" />
            ))}
          </div>
        ) : doctors.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
            <p className="text-base font-medium text-slate-700">No doctors matched your filters.</p>
            <button
              onClick={() => {
                setSelectedSpec('');
                setCityFilter('');
                setMinRating('');
                fetchData();
              }}
              className="mt-3 text-sm font-semibold text-brand-600 hover:underline"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {doctors.map((doc) => (
              <div
                key={doc.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md"
              >
                <div>
                  <div className="flex items-start gap-4">
                    <img
                      src={
                        doc.profileImageUrl ||
                        `https://ui-avatars.com/api/?name=${encodeURIComponent(
                          `${doc.firstName} ${doc.lastName}`
                        )}&background=059669&color=fff&size=128`
                      }
                      alt={`Dr. ${doc.firstName}`}
                      className="h-16 w-16 rounded-full border-2 border-brand-100 object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <Link
                        to={`/doctors/${doc.id}`}
                        className="block truncate text-lg font-bold text-slate-900 hover:text-brand-600"
                      >
                        Dr. {doc.firstName} {doc.lastName}
                      </Link>
                      <p className="text-sm font-semibold text-brand-600">
                        {doc.specialization || 'General Physician'}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-slate-500">
                        {doc.qualifications || 'MBBS'} &bull; {doc.experienceYears || 0} yrs exp.
                      </p>
                      <div className="mt-1.5">
                        <StarRating rating={doc.averageRating} totalReviews={doc.totalReviews} />
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 space-y-1.5 border-t border-slate-100 pt-3 text-xs text-slate-600">
                    <div className="flex items-center gap-2">
                      <Building2 className="h-4 w-4 text-slate-400" />
                      <span>
                        {doc.hospital || 'Clinic N/A'}
                        {doc.hospitalCity ? `, ${doc.hospitalCity}` : ''}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-slate-400" />
                      <span className="truncate">{doc.workingDays || 'Schedule not set'}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                  <div>
                    <span className="block text-[11px] uppercase tracking-wide text-slate-400">
                      Consultation Fee
                    </span>
                    <span className="inline-flex items-center text-lg font-extrabold text-slate-900">
                      <IndianRupee className="h-4 w-4" />
                      {doc.consultationFee ?? 500}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <Link
                      to={`/doctors/${doc.id}`}
                      className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      Profile
                    </Link>
                    <button
                      onClick={() => handleBookClick(doc.id)}
                      className="rounded-lg bg-brand-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-brand-700"
                    >
                      Book Now
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Partner Hospitals Section */}
      {hospitals.length > 0 && (
        <section className="border-t border-slate-200 bg-white py-12">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <h2 className="text-2xl font-bold text-slate-900">Partner Hospitals &amp; Clinics</h2>
            <p className="mb-6 text-sm text-slate-500">
              Explore hospital facilities, photo galleries, and in-house specialists
            </p>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {hospitals.map((hosp) => (
                <Link
                  key={hosp.id}
                  to={`/hospitals/${hosp.id}`}
                  className="group overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 transition hover:shadow-md"
                >
                  <div className="h-44 w-full overflow-hidden bg-slate-200">
                    <img
                      src={
                        hosp.coverImageUrl ||
                        'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=800&q=80'
                      }
                      alt={hosp.name}
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-5">
                    <h3 className="text-lg font-bold text-slate-900 group-hover:text-brand-600">
                      {hosp.name}
                    </h3>
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                      <MapPin className="h-3.5 w-3.5 text-brand-600" />
                      {hosp.address ? `${hosp.address}, ` : ''}
                      {hosp.city}
                    </p>
                    {hosp.facilities && (
                      <p className="mt-2 line-clamp-1 text-xs text-slate-600">
                        Facilities: {hosp.facilities}
                      </p>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}