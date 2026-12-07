import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Building2,
  Clock,
  IndianRupee,
  Languages,
  Award,
  CalendarCheck,
  ArrowLeft,
  MessageSquare,
} from 'lucide-react';
import api from '../services/api';
import StarRating from '../components/StarRating';

export default function DoctorProfilePage({ user }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [doctor, setDoctor] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadProfile = async () => {
      setLoading(true);
      try {
        const [docRes, revRes] = await Promise.all([
          api.get(`/doctors/${id}`),
          api.get(`/reviews/doctor/${id}`),
        ]);
        setDoctor(docRes.data);
        setReviews(Array.isArray(revRes.data) ? revRes.data : []);
      } catch (err) {
        console.error('Failed to load doctor profile:', err);
      } finally {
        setLoading(false);
      }
    };
    loadProfile();
  }, [id]);

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <div className="h-72 animate-pulse rounded-2xl bg-slate-200" />
      </div>
    );
  }

  if (!doctor) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 text-center">
        <p className="text-lg font-semibold text-slate-700">Doctor not found.</p>
        <Link to="/" className="mt-3 inline-block text-sm font-semibold text-brand-600 hover:underline">
          Back to Directory
        </Link>
      </div>
    );
  }

  const handleBook = () => {
    if (!user) {
      navigate('/login');
    } else {
      navigate(`/patient-home?doctorId=${doctor.id}`);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <Link
        to="/"
        className="mb-5 inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-brand-600"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Doctors
      </Link>

      {/* Main Profile Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-5">
            <img
              src={
                doctor.profileImageUrl ||
                `https://ui-avatars.com/api/?name=${encodeURIComponent(
                  `${doctor.firstName} ${doctor.lastName}`
                )}&background=059669&color=fff&size=160`
              }
              alt={`Dr. ${doctor.firstName}`}
              className="h-24 w-24 rounded-2xl border-2 border-brand-100 object-cover"
            />
            <div>
              <span className="rounded-full bg-brand-50 px-3 py-0.5 text-xs font-bold text-brand-700">
                {doctor.specialization || 'Specialist'}
              </span>
              <h1 className="mt-1.5 text-2xl font-extrabold text-slate-900">
                Dr. {doctor.firstName} {doctor.lastName}
              </h1>
              <p className="text-sm font-medium text-slate-600">
                {doctor.qualifications || 'MBBS'}
              </p>
              <div className="mt-2">
                <StarRating rating={doctor.averageRating} totalReviews={doctor.totalReviews} />
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-brand-100 bg-brand-50/60 p-4 text-center sm:min-w-[190px]">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Consultation Fee
            </span>
            <div className="mt-1 flex items-center justify-center text-2xl font-extrabold text-slate-900">
              <IndianRupee className="h-5 w-5" />
              {doctor.consultationFee ?? 500}
            </div>
            <button
              onClick={handleBook}
              className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-brand-700"
            >
              <CalendarCheck className="h-4 w-4" /> Book Appointment
            </button>
          </div>
        </div>

        {/* Bio & Key Details */}
        {doctor.bio && (
          <div className="mt-6 border-t border-slate-100 pt-5">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">About Doctor</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-700">{doctor.bio}</p>
          </div>
        )}

        <div className="mt-6 grid grid-cols-1 gap-4 border-t border-slate-100 pt-5 sm:grid-cols-2">
          <div className="flex items-start gap-3">
            <Building2 className="mt-0.5 h-5 w-5 text-brand-600" />
            <div>
              <p className="text-xs font-semibold uppercase text-slate-400">Hospital</p>
              {doctor.hospitalId ? (
                <Link
                  to={`/hospitals/${doctor.hospitalId}`}
                  className="text-sm font-bold text-slate-800 hover:text-brand-600"
                >
                  {doctor.hospital} {doctor.hospitalCity ? `(${doctor.hospitalCity})` : ''}
                </Link>
              ) : (
                <p className="text-sm font-medium text-slate-700">Not assigned</p>
              )}
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Award className="mt-0.5 h-5 w-5 text-brand-600" />
            <div>
              <p className="text-xs font-semibold uppercase text-slate-400">Experience</p>
              <p className="text-sm font-bold text-slate-800">{doctor.experienceYears || 0} Years</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Clock className="mt-0.5 h-5 w-5 text-brand-600" />
            <div>
              <p className="text-xs font-semibold uppercase text-slate-400">Available Days</p>
              <p className="text-sm font-medium text-slate-800">
                {doctor.workingDays || 'Contact clinic'}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Languages className="mt-0.5 h-5 w-5 text-brand-600" />
            <div>
              <p className="text-xs font-semibold uppercase text-slate-400">Languages</p>
              <p className="text-sm font-medium text-slate-800">
                {doctor.languages || 'English, Hindi'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Patient Reviews Section */}
      <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
            <MessageSquare className="h-5 w-5 text-brand-600" />
            Verified Patient Reviews ({reviews.length})
          </h2>
          <StarRating rating={doctor.averageRating} totalReviews={doctor.totalReviews} />
        </div>

        {reviews.length === 0 ? (
          <p className="mt-4 text-sm text-slate-500">
            No reviews yet. Patients can leave a verified 5-star review after their visit.
          </p>
        ) : (
          <div className="mt-5 space-y-4">
            {reviews.map((rev) => (
              <div key={rev.id} className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <img
                      src={
                        rev.patientImageUrl ||
                        `https://ui-avatars.com/api/?name=${encodeURIComponent(
                          rev.patientName || 'Patient'
                        )}&background=cbd5e1&color=1e293b&size=64`
                      }
                      alt={rev.patientName}
                      className="h-8 w-8 rounded-full object-cover"
                    />
                    <div>
                      <p className="text-sm font-bold text-slate-800">
                        {rev.patientName || 'Verified Patient'}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        {rev.createdAt ? new Date(rev.createdAt).toLocaleDateString() : ''}
                      </p>
                    </div>
                  </div>
                  <StarRating rating={rev.rating} />
                </div>
                {rev.comment && <p className="mt-2.5 text-sm text-slate-700">{rev.comment}</p>}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}