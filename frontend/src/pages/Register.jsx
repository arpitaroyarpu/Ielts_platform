import { useState, useContext } from 'react';
import AuthContext from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { User, Mail, Lock, Eye, EyeOff, UserPlus, GraduationCap, BookOpen, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';

const Register = () => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [passwordConfirmation, setPasswordConfirmation] = useState('');
    const [role, setRole] = useState('student');
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const { register } = useContext(AuthContext);
    const navigate = useNavigate();
    const [isLoading, setIsLoading] = useState(false);
    const [phoneNumber, setPhoneNumber] = useState('');
    const [dateOfBirth, setDateOfBirth] = useState('');
    const [gender, setGender] = useState('male');
    const [nationality, setNationality] = useState('');
    const [currentAddress, setCurrentAddress] = useState('');
    const [profilePhotoUrl, setProfilePhotoUrl] = useState('');
    const [highestDegree, setHighestDegree] = useState('');
    const [majorSubject, setMajorSubject] = useState('');
    const [institutionName, setInstitutionName] = useState('');
    const [graduationYear, setGraduationYear] = useState('');
    const [skills, setSkills] = useState([]);
    const [specializationText, setSpecializationText] = useState('');
    const [ieltsScore, setIeltsScore] = useState('');
    const [ieltsCertificate, setIeltsCertificate] = useState(null);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);

        const loadingToast = toast.loading('Creating your account...');

        if (password !== passwordConfirmation) {
            toast.error('Passwords do not match', { id: loadingToast });
            setIsLoading(false);
            return;
        }

        try {
            let details = {};
            if (role === 'instructor') {
                const specialization = specializationText.split(',').map(s => s.trim()).filter(Boolean);

                if (!phoneNumber || !dateOfBirth || !gender || !nationality || !currentAddress ||
                    !highestDegree || !majorSubject || !institutionName || !graduationYear ||
                    skills.length === 0 || specialization.length === 0 || !ieltsScore) {
                    toast.error('Please fill all mandatory teacher fields', { id: loadingToast });
                    setIsLoading(false);
                    return;
                }

                details = {
                    phone_number: phoneNumber,
                    date_of_birth: dateOfBirth,
                    gender,
                    nationality,
                    current_address: currentAddress,
                    profile_photo_url: profilePhotoUrl || undefined,
                    highest_degree: highestDegree,
                    major_subject: majorSubject,
                    institution_name: institutionName,
                    graduation_year: Number(graduationYear),
                    skills,
                    specialization,
                    ielts_score: ieltsScore,
                    ielts_certificate: ieltsCertificate,
                };
            }

            const response = await register(name, email, password, passwordConfirmation, role, details);
            
            if (response.require_approval) {
                toast.success('Account created! Please wait for admin approval.', { id: loadingToast, duration: 6000 });
                navigate('/login');
            } else {
                toast.success('Account created successfully!', { id: loadingToast });
                navigate('/dashboard');
            }
        } catch (err) {
            const responseData = err.response?.data;
            let errorMessage = 'Registration failed. Please try again.';
            
            if (responseData) {
                if (typeof responseData === 'object' && !responseData.message) {
                    const firstError = Object.values(responseData).flat()[0];
                    errorMessage = firstError || errorMessage;
                } else {
                    errorMessage = responseData.message || errorMessage;
                }
            }
            toast.error(errorMessage, { id: loadingToast });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex justify-center bg-gradient-to-br from-red-50 via-rose-50 to-slate-50 dark:from-slate-950 dark:via-red-950 dark:to-slate-950 transition-colors duration-300 py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
            {/* Background Blobs */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
                <div className="absolute top-[-10%] right-[-5%] w-96 h-96 bg-red-500 rounded-full mix-blend-overlay filter blur-3xl opacity-15 animate-blob"></div>
                <div className="absolute bottom-[-10%] left-[-5%] w-96 h-96 bg-rose-500 rounded-full mix-blend-overlay filter blur-3xl opacity-15 animate-blob animation-delay-2000"></div>
                <div className="absolute top-[40%] left-[20%] w-72 h-72 bg-red-400 rounded-full mix-blend-overlay filter blur-3xl opacity-15 animate-blob animation-delay-4000"></div>
            </div>

            <div className={`${role === 'instructor' ? 'max-w-4xl' : 'max-w-2xl'} w-full my-auto space-y-8 bg-white/95 dark:bg-slate-800/90 backdrop-blur-lg p-8 rounded-2xl shadow-2xl border border-white/20 dark:border-slate-700/50 relative z-10 transition-all duration-300`}>
                <Link to="/" className="absolute top-8 left-8 text-gray-400 hover:text-red-600 dark:hover:text-red-400 transition-colors">
                    <ArrowLeft size={24} />
                </Link>
                <div className="text-center">
                    <div className="mx-auto h-12 w-12 bg-red-600 rounded-full flex items-center justify-center mb-4 shadow-lg shadow-red-600/30">
                        <UserPlus className="h-6 w-6 text-white" />
                    </div>
                    <h2 className="text-3xl font-bold text-gray-900 dark:text-white tracking-tight">
                        Create Account
                    </h2>
                    <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
                        Join us to start your IELTS preparation journey
                    </p>
                </div>

                <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
                    <div className="grid grid-cols-2 gap-4 mb-6">
                        <div 
                            className={`cursor-pointer border rounded-lg p-4 flex flex-col items-center justify-center transition-all ${role === 'student' ? 'border-red-500 bg-red-50 text-red-700 ring-2 ring-red-500 ring-opacity-50 dark:bg-red-900/20 dark:text-red-200 dark:border-red-500' : 'border-gray-200 hover:border-red-300 hover:bg-gray-50 dark:border-slate-600 dark:hover:border-red-400 dark:hover:bg-slate-700/50 dark:text-gray-300'}`}
                            onClick={() => setRole('student')}
                        >
                            <GraduationCap className={`h-8 w-8 mb-2 ${role === 'student' ? 'text-red-600 dark:text-red-300' : 'text-gray-400 dark:text-gray-500'}`} />
                            <span className="font-medium text-sm">Student</span>
                        </div>
                        <div 
                            className={`cursor-pointer border rounded-lg p-4 flex flex-col items-center justify-center transition-all ${role === 'instructor' ? 'border-red-500 bg-red-50 text-red-700 ring-2 ring-red-500 ring-opacity-50 dark:bg-red-900/20 dark:text-red-200 dark:border-red-500' : 'border-gray-200 hover:border-red-300 hover:bg-gray-50 dark:border-slate-600 dark:hover:border-red-400 dark:hover:bg-slate-700/50 dark:text-gray-300'}`}
                            onClick={() => setRole('instructor')}
                        >
                            <BookOpen className={`h-8 w-8 mb-2 ${role === 'instructor' ? 'text-red-600 dark:text-red-300' : 'text-gray-400 dark:text-gray-500'}`} />
                            <span className="font-medium text-sm">Teacher</span>
                        </div>
                    </div>

                    <div className="space-y-5">
                        <div>
                            <label htmlFor="name" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Full Name
                            </label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <User className="h-5 w-5 text-gray-400 dark:text-gray-500" />
                                </div>
                                <input
                                    id="name"
                                    name="name"
                                    type="text"
                                    required
                                    className="block w-full pl-10 pr-3 py-2.5 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-colors sm:text-sm bg-gray-50/50 hover:bg-white dark:bg-slate-700/50 dark:hover:bg-slate-700 dark:text-white dark:placeholder-gray-400"
                                    placeholder="John Doe"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                />
                            </div>
                        </div>
                        
                        {role === 'instructor' && (
                            <div className="space-y-6">
                                <div className="pt-2">
                                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">🧑‍🏫 Personal Information</h3>
                                    <div className="mt-4 space-y-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Phone Number</label>
                                            <input className="block w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-red-500 bg-white dark:bg-slate-700/50 dark:text-white" value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} required />
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Date of Birth</label>
                                                <input type="date" className="block w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-red-500 bg-white dark:bg-slate-700/50 dark:text-white dark:[color-scheme:dark]" value={dateOfBirth} onChange={(e) => setDateOfBirth(e.target.value)} required />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Gender</label>
                                                <select className="block w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-red-500 bg-white dark:bg-slate-700/50 dark:text-white" value={gender} onChange={(e) => setGender(e.target.value)}>
                                                    <option value="male">Male</option>
                                                    <option value="female">Female</option>
                                                    <option value="other">Other</option>
                                                </select>
                                            </div>
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nationality</label>
                                                <input className="block w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-red-500 bg-white dark:bg-slate-700/50 dark:text-white" value={nationality} onChange={(e) => setNationality(e.target.value)} required />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Current Address</label>
                                                <input className="block w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-red-500 bg-white dark:bg-slate-700/50 dark:text-white" value={currentAddress} onChange={(e) => setCurrentAddress(e.target.value)} required />
                                            </div>
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Profile Photo URL</label>
                                            <input className="block w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-red-500 bg-white dark:bg-slate-700/50 dark:text-white" value={profilePhotoUrl} onChange={(e) => setProfilePhotoUrl(e.target.value)} placeholder="https://..." />
                                        </div>
                                    </div>
                                </div>

                                <div>
                                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">🎓 Academic Qualification</h3>
                                    <div className="mt-4 space-y-4">
                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Highest Degree</label>
                                                <input className="block w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-red-500 bg-white dark:bg-slate-700/50 dark:text-white" value={highestDegree} onChange={(e) => setHighestDegree(e.target.value)} required />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Major Subject</label>
                                                <input className="block w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-red-500 bg-white dark:bg-slate-700/50 dark:text-white" value={majorSubject} onChange={(e) => setMajorSubject(e.target.value)} required />
                                            </div>
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Institution Name</label>
                                                <input className="block w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-red-500 bg-white dark:bg-slate-700/50 dark:text-white" value={institutionName} onChange={(e) => setInstitutionName(e.target.value)} required />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Graduation Year</label>
                                                <input type="number" min="1950" max="2099" className="block w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-red-500 bg-white dark:bg-slate-700/50 dark:text-white" value={graduationYear} onChange={(e) => setGraduationYear(e.target.value)} required />
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div>
                                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">🧠 Teaching Expertise</h3>
                                    <div className="mt-4 space-y-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Skills</label>
                                            <div className="grid grid-cols-2 gap-2">
                                                {['Listening','Reading','Writing','Speaking'].map(s => (
                                                    <label key={s} className="inline-flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                                                        <input type="checkbox" className="rounded border-gray-300 text-red-600 shadow-sm focus:border-red-300 focus:ring focus:ring-red-200 focus:ring-opacity-50" checked={skills.includes(s)} onChange={(e) => {
                                                            const checked = e.target.checked;
                                                            setSkills(prev => checked ? [...prev, s] : prev.filter(x => x !== s));
                                                        }} />
                                                        <span>{s}</span>
                                                    </label>
                                                ))}
                                            </div>
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Specialization (comma-separated)</label>
                                            <input className="block w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-red-500 bg-white dark:bg-slate-700/50 dark:text-white" value={specializationText} onChange={(e) => setSpecializationText(e.target.value)} placeholder="Writing Task 2, Speaking Mock, Band Improvement" required />
                                        </div>
                                    </div>
                                </div>

                                <div>
                                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">🗣️ Language Proficiency</h3>
                                    <div className="mt-4 space-y-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">IELTS Score</label>
                                            <input 
                                                type="number" 
                                                step="0.5" 
                                                min="0" 
                                                max="9" 
                                                className="block w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-red-500 bg-white dark:bg-slate-700/50 dark:text-white" 
                                                value={ieltsScore} 
                                                onChange={(e) => setIeltsScore(e.target.value)} 
                                                placeholder="e.g. 7.5"
                                                required 
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">IELTS Certificate (PDF/Image)</label>
                                            <input 
                                                type="file" 
                                                className="block w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-red-500 bg-white dark:bg-slate-700/50 dark:text-white file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-red-50 file:text-red-700 hover:file:bg-red-100 dark:file:bg-red-900/30 dark:file:text-red-200 dark:hover:file:bg-red-900/50" 
                                                accept=".pdf,.jpg,.jpeg,.png"
                                                onChange={(e) => setIeltsCertificate(e.target.files[0])}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        <div>
                            <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Email Address
                            </label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <Mail className="h-5 w-5 text-gray-400 dark:text-gray-500" />
                                </div>
                                <input
                                    id="email"
                                    name="email"
                                    type="email"
                                    required
                                    className="block w-full pl-10 pr-3 py-2.5 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-colors sm:text-sm bg-gray-50/50 hover:bg-white dark:bg-slate-700/50 dark:hover:bg-slate-700 dark:text-white dark:placeholder-gray-400"
                                    placeholder="name@example.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                />
                            </div>
                        </div>

                        <div>
                            <label htmlFor="password" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Password
                            </label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <Lock className="h-5 w-5 text-gray-400 dark:text-gray-500" />
                                </div>
                                <input
                                    id="password"
                                    name="password"
                                    type={showPassword ? "text" : "password"}
                                    required
                                    className="block w-full pl-10 pr-10 py-2.5 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-colors sm:text-sm bg-gray-50/50 hover:bg-white dark:bg-slate-700/50 dark:hover:bg-slate-700 dark:text-white dark:placeholder-gray-400"
                                    placeholder="Create a password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                />
                                <button
                                    type="button"
                                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300 cursor-pointer transition-colors"
                                    onClick={() => setShowPassword(!showPassword)}
                                >
                                    {showPassword ? (
                                        <EyeOff className="h-5 w-5" />
                                    ) : (
                                        <Eye className="h-5 w-5" />
                                    )}
                                </button>
                            </div>
                        </div>

                        <div>
                            <label htmlFor="password-confirm" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Confirm Password
                            </label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <Lock className="h-5 w-5 text-gray-400 dark:text-gray-500" />
                                </div>
                                <input
                                    id="password-confirm"
                                    name="password-confirm"
                                    type={showConfirmPassword ? "text" : "password"}
                                    required
                                    className="block w-full pl-10 pr-10 py-2.5 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-colors sm:text-sm bg-gray-50/50 hover:bg-white dark:bg-slate-700/50 dark:hover:bg-slate-700 dark:text-white dark:placeholder-gray-400"
                                    placeholder="Confirm your password"
                                    value={passwordConfirmation}
                                    onChange={(e) => setPasswordConfirmation(e.target.value)}
                                />
                                <button
                                    type="button"
                                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300 cursor-pointer transition-colors"
                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                >
                                    {showConfirmPassword ? (
                                        <EyeOff className="h-5 w-5" />
                                    ) : (
                                        <Eye className="h-5 w-5" />
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>

                    <div>
                        <button
                            type="submit"
                            disabled={isLoading}
                            className={`group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-semibold rounded-lg text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 shadow-lg shadow-red-600/30 transition-all duration-200 ${
                                isLoading ? 'opacity-75 cursor-not-allowed' : 'hover:-translate-y-0.5'
                            }`}
                        >
                            {isLoading ? (
                                <span className="flex items-center">
                                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    Creating Account...
                                </span>
                            ) : (
                                'Create Account'
                            )}
                        </button>
                    </div>

                    <div className="relative">
                        <div className="absolute inset-0 flex items-center">
                            <div className="w-full border-t border-gray-200 dark:border-gray-700"></div>
                        </div>
                        <div className="relative flex justify-center text-sm">
                            <span className="px-2 bg-white dark:bg-slate-800 text-gray-500 dark:text-gray-400 transition-colors duration-300">
                                Already have an account?
                            </span>
                        </div>
                    </div>

                    <div className="mt-6 text-center">
                        <Link 
                            to="/login" 
                            className="font-medium text-red-600 hover:text-red-500 dark:text-red-400 dark:hover:text-red-300 transition-colors inline-flex items-center"
                        >
                            Sign in to your account
                            <span aria-hidden="true" className="ml-1">&rarr;</span>
                        </Link>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default Register;
