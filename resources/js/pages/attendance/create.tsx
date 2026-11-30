import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { ArrowLeft, Camera, CheckCircle2, Clock3, LoaderCircle, MapPin, ShieldCheck } from 'lucide-react';
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';

const todayLocal = () => {
    const now = new Date();
    return new Date(now.getTime() - now.getTimezoneOffset() * 60_000).toISOString().slice(0, 10);
};

export default function CreateAttendance() {
    const { flash } = usePage<{ flash?: { success?: string } }>().props;
    const { data, setData, post, processing, errors, reset, transform } = useForm({
        id_card_code: '',
        attendance_date: todayLocal(),
        action: 'clock_in',
        face_photo: null as File | null,
        latitude: '',
        longitude: '',
    });
    const [locating, setLocating] = useState(false);
    const [locationMessage, setLocationMessage] = useState('');
    const [photoPreview, setPhotoPreview] = useState('');
    const [success, setSuccess] = useState('');
    const photoInput = useRef<HTMLInputElement>(null);
    const locationRef = useRef({ latitude: '', longitude: '' });

    useEffect(() => {
        if (!data.face_photo) {
            setPhotoPreview('');
            return;
        }

        const previewUrl = URL.createObjectURL(data.face_photo);
        setPhotoPreview(previewUrl);
        return () => URL.revokeObjectURL(previewUrl);
    }, [data.face_photo]);

    useEffect(() => {
        if (flash?.success) setSuccess(flash.success);
    }, [flash?.success]);

    const captureLocationAndSubmit = () => {
        if (!navigator.geolocation) {
            setLocationMessage('Location is not supported by this browser. Please use a device with GPS support.');
            return;
        }

        setLocating(true);
        setLocationMessage('');
        navigator.geolocation.getCurrentPosition(
            ({ coords }) => {
                locationRef.current = {
                    latitude: coords.latitude.toString(),
                    longitude: coords.longitude.toString(),
                };
                setData((current) => ({
                    ...current,
                    ...locationRef.current,
                }));
                setLocating(false);
                transform((formData) => ({ ...formData, ...locationRef.current }));
                post(route('attendance.store'), {
                    forceFormData: true,
                    onSuccess: () => {
                        reset();
                        locationRef.current = { latitude: '', longitude: '' };
                        if (photoInput.current) photoInput.current.value = '';
                        setLocationMessage('');
                        setSuccess('Attendance submitted successfully.');
                    },
                });
            },
            () => {
                setLocationMessage('Location permission was denied or could not be determined. Please allow location access and try again.');
                setLocating(false);
            },
            { enableHighAccuracy: true, timeout: 15_000, maximumAge: 0 },
        );
    };

    const choosePhoto = (event: ChangeEvent<HTMLInputElement>) => {
        setData('face_photo', event.target.files?.[0] ?? null);
    };

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setSuccess('');
        setLocationMessage('');
        captureLocationAndSubmit();
    };

    const locationCaptured = data.latitude !== '' && data.longitude !== '';

    return (
        <>
            <Head title="Employee Attendance" />
            <main className="min-h-screen bg-slate-100 px-4 py-8 text-slate-900 sm:py-12">
                <div className="mx-auto max-w-2xl">
                    <Link
                        href="/"
                        className="mb-5 inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-amber-400 hover:text-slate-950"
                    >
                        <ArrowLeft size={16} />
                        Back to Home
                    </Link>
                    <header className="mb-6 flex items-center gap-3">
                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-400 text-slate-950">
                            <Clock3 size={25} />
                        </div>
                        <div>
                            <p className="text-xs font-bold tracking-[0.2em] text-amber-700 uppercase">Sabatani</p>
                            <h1 className="text-2xl font-black tracking-tight sm:text-3xl">Employee attendance</h1>
                        </div>
                    </header>

                    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                        <div className="bg-slate-950 px-6 py-5 text-white sm:px-8">
                            <h2 className="text-lg font-bold">Clock in or out</h2>
                            <p className="mt-1 text-sm text-slate-300">Enter your ID card code and submit your attendance.</p>
                        </div>

                        <form onSubmit={submit} className="space-y-6 p-6 sm:p-8">
                            {success && (
                                <div
                                    role="status"
                                    className="flex items-center gap-2 rounded-lg bg-emerald-50 p-4 text-sm font-medium text-emerald-800"
                                >
                                    <CheckCircle2 size={18} />
                                    {success}
                                </div>
                            )}

                            <div className="grid gap-5 sm:grid-cols-2">
                                <div className="space-y-2 sm:col-span-2">
                                    <label htmlFor="id_card_code" className="text-sm font-semibold">
                                        ID card code
                                    </label>
                                    <input
                                        id="id_card_code"
                                        value={data.id_card_code}
                                        onChange={(event) => setData('id_card_code', event.target.value)}
                                        autoComplete="off"
                                        required
                                        maxLength={100}
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-200"
                                        placeholder="Enter your ID card code"
                                    />
                                    {errors.id_card_code && <p className="text-sm text-red-600">{errors.id_card_code}</p>}
                                </div>

                                <div className="space-y-2">
                                    <label htmlFor="attendance_date" className="text-sm font-semibold">
                                        Date
                                    </label>
                                    <input
                                        id="attendance_date"
                                        type="date"
                                        value={data.attendance_date}
                                        onChange={(event) => setData('attendance_date', event.target.value)}
                                        required
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-200"
                                    />
                                    {errors.attendance_date && <p className="text-sm text-red-600">{errors.attendance_date}</p>}
                                </div>

                                <div className="space-y-2">
                                    <label htmlFor="action" className="text-sm font-semibold">
                                        Clock action
                                    </label>
                                    <select
                                        id="action"
                                        value={data.action}
                                        onChange={(event) => setData('action', event.target.value)}
                                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-200"
                                    >
                                        <option value="clock_in">Clock in</option>
                                        <option value="clock_out">Clock out</option>
                                    </select>
                                    {errors.action && <p className="text-sm text-red-600">{errors.action}</p>}
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label htmlFor="face_photo" className="text-sm font-semibold">
                                    Face photo
                                </label>
                                <label
                                    htmlFor="face_photo"
                                    className="flex min-h-32 cursor-pointer items-center justify-center gap-4 rounded-lg border-2 border-dashed border-slate-300 bg-slate-50 p-4 transition hover:border-amber-500"
                                >
                                    {photoPreview ? (
                                        <img src={photoPreview} alt="Selected face preview" className="h-24 w-24 rounded-lg object-cover" />
                                    ) : (
                                        <Camera className="text-slate-500" size={28} />
                                    )}
                                    <span className="text-sm text-slate-600">{data.face_photo?.name ?? 'Take or choose a clear face photo'}</span>
                                </label>
                                <input
                                    id="face_photo"
                                    ref={photoInput}
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    capture="user"
                                    onChange={choosePhoto}
                                    required
                                    className="sr-only"
                                />
                                <p className="text-xs text-slate-500">JPEG, PNG, or WebP; maximum 5 MB.</p>
                                {errors.face_photo && <p className="text-sm text-red-600">{errors.face_photo}</p>}
                            </div>

                            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                    <div className="flex gap-3">
                                        <MapPin className="mt-0.5 shrink-0 text-amber-700" size={20} />
                                        <div>
                                            <p className="text-sm font-semibold">Current location</p>
                                            <p className="mt-1 text-xs text-slate-600">
                                                {locating
                                                    ? 'Getting GPS location…'
                                                    : locationCaptured
                                                      ? `${Number(data.latitude).toFixed(6)}, ${Number(data.longitude).toFixed(6)}`
                                                      : 'GPS will be captured automatically when you submit.'}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                                {locationMessage && <p className="mt-3 text-xs text-slate-600">{locationMessage}</p>}
                                {(errors.latitude || errors.longitude) && (
                                    <p className="mt-3 text-sm text-red-600">{errors.latitude || errors.longitude}</p>
                                )}
                            </div>

                            <div className="flex gap-2 rounded-lg bg-amber-50 p-3 text-xs leading-5 text-amber-950">
                                <ShieldCheck className="mt-0.5 shrink-0" size={17} />
                                <p>
                                    Your face photo and GPS location are saved with this attendance record. GPS coordinates are sent to OpenStreetMap
                                    to look up the address. Submission time is recorded automatically.
                                </p>
                            </div>

                            <button
                                type="submit"
                                disabled={processing || locating}
                                className="flex w-full items-center justify-center gap-2 rounded-lg bg-amber-400 px-4 py-3 font-bold text-slate-950 transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {(processing || locating) && <LoaderCircle size={18} className="animate-spin" />}
                                {locating ? 'Getting location…' : processing ? 'Submitting…' : 'Submit attendance'}
                            </button>
                        </form>
                    </section>
                    <p className="mt-4 text-center text-xs text-slate-500">Location permission is needed. GPS works only over HTTPS or localhost.</p>
                </div>
            </main>
        </>
    );
}
