import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Calendar,
  Users,
  CheckCircle,
  Clock,
  Shield,
  Smartphone,
  GraduationCap,
  UserCheck,
  BarChart3,
  ArrowRight,
  Menu,
  X
} from 'lucide-react';

const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  const fadeInUp = {
    initial: { opacity: 0, y: 60 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6 }
  };

  const staggerContainer = {
    animate: {
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const features = [
    {
      icon: <Calendar className="h-8 w-8" />,
      title: "Easy Leave Application",
      description: "Submit leave requests with just a few clicks. Upload supporting documents and track status in real-time."
    },
    {
      icon: <UserCheck className="h-8 w-8" />,
      title: "Multi-Level Approval",
      description: "Streamlined approval workflow from teachers to principals and headmasters based on leave type."
    },
    {
      icon: <BarChart3 className="h-8 w-8" />,
      title: "Analytics & Reports",
      description: "Comprehensive dashboards with attendance tracking, leave patterns, and institutional analytics."
    },
    {
      icon: <Smartphone className="h-8 w-8" />,
      title: "Mobile Responsive",
      description: "Access the system from any device - desktop, tablet, or mobile with a seamless experience."
    },
    {
      icon: <Shield className="h-8 w-8" />,
      title: "Secure & Reliable",
      description: "Enterprise-grade security with role-based access control and data encryption."
    },
    {
      icon: <Clock className="h-8 w-8" />,
      title: "Real-time Notifications",
      description: "Instant notifications for application status updates, approvals, and important announcements."
    }
  ];

  const userRoles = [
    {
      icon: <GraduationCap className="h-12 w-12" />,
      title: "Students",
      description: "Apply for leave, track applications, view attendance, and manage your academic calendar.",
      features: ["Submit leave applications", "Track approval status", "View attendance records", "Academic calendar"]
    },
    {
      icon: <Users className="h-12 w-12" />,
      title: "Teachers",
      description: "Review and approve student applications, manage class attendance, and generate reports.",
      features: ["Approve/reject applications", "Attendance management", "Student analytics", "Class reports"]
    },
    {
      icon: <UserCheck className="h-12 w-12" />,
      title: "Principals & Headmasters",
      description: "Oversee institutional leave management with comprehensive analytics and administrative controls.",
      features: ["Institution-wide analytics", "Policy management", "Advanced reporting", "User administration"]
    }
  ];

  const steps = [
    {
      number: "01",
      title: "Register & Login",
      description: "Create your account or login with your institutional credentials."
    },
    {
      number: "02",
      title: "Submit Application",
      description: "Fill out the leave form with dates, reason, and upload any required documents."
    },
    {
      number: "03",
      title: "Approval Process",
      description: "Your application goes through the appropriate approval workflow based on leave type."
    },
    {
      number: "04",
      title: "Get Notified",
      description: "Receive real-time notifications about your application status and decisions."
    }
  ];

  return (
    <div className="min-h-screen bg-black">
      {/* Navigation */}
      <nav className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <div className="flex items-center space-x-2">
              <div className="h-10 w-10 rounded-full bg-primary flex items-center justify-center text-white font-bold text-lg">
                SL
              </div>
              <span className="text-2xl font-bold text-gray-900">StuLev</span>
            </div>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center space-x-8">
              <a href="#features" className="text-gray-600 hover:text-primary transition-colors">Features</a>
              <a href="#how-it-works" className="text-gray-600 hover:text-primary transition-colors">How it Works</a>
              <a href="#roles" className="text-gray-600 hover:text-primary transition-colors">User Roles</a>
              <a href="#pricing" className="text-gray-600 hover:text-primary transition-colors">Pricing</a>
              <button
                onClick={() => navigate('/admin-access')}
                className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-4 py-2 rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all duration-200 flex items-center gap-2 text-sm font-medium"
              >
                <Shield className="w-4 h-4" />
                Admin Portal
              </button>
              <button
                onClick={() => navigate('/login')}
                className="bg-primary text-white px-6 py-2 rounded-lg hover:bg-primary-dark transition-colors"
              >
                Get Started
              </button>
            </div>

            {/* Mobile menu button */}
            <div className="md:hidden">
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="text-gray-600 hover:text-gray-900"
              >
                {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </div>
          </div>

          {/* Mobile Navigation */}
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden border-t border-gray-200 py-4"
            >
              <div className="flex flex-col space-y-4">
                <a href="#features" className="text-gray-600 hover:text-primary transition-colors">Features</a>
                <a href="#how-it-works" className="text-gray-600 hover:text-primary transition-colors">How it Works</a>
                <a href="#roles" className="text-gray-600 hover:text-primary transition-colors">User Roles</a>
                <a href="#pricing" className="text-gray-600 hover:text-primary transition-colors">Pricing</a>
                <button
                  onClick={() => navigate('/admin-access')}
                  className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-4 py-2 rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all duration-200 flex items-center gap-2 text-sm font-medium"
                >
                  <Shield className="w-4 h-4" />
                  Admin Portal
                </button>
                <button
                  onClick={() => navigate('/login')}
                  className="bg-primary text-white px-6 py-2 rounded-lg hover:bg-primary-dark transition-colors text-left"
                >
                  Get Started
                </button>
              </div>
            </motion.div>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary/5 via-white to-secondary/5 py-20 lg:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            className="text-center"
            initial="initial"
            animate="animate"
            variants={staggerContainer}
          >
            <motion.h1
              className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 mb-6"
              variants={fadeInUp}
            >
              Modern Leave Management
              <span className="block text-primary">for Educational Institutions</span>
            </motion.h1>

            <motion.p
              className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto"
              variants={fadeInUp}
            >
              Streamline your institution's leave management process with our comprehensive digital solution.
              From student applications to administrative approvals, manage everything in one place.
            </motion.p>

            <motion.div
              className="flex flex-col sm:flex-row gap-4 justify-center items-center"
              variants={fadeInUp}
            >
              <button
                onClick={() => navigate('/register')}
                className="bg-primary text-white px-8 py-4 rounded-lg text-lg font-semibold hover:bg-primary-dark transition-colors flex items-center space-x-2 w-full sm:w-auto"
              >
                <span>Start Free Trial</span>
                <ArrowRight className="h-5 w-5" />
              </button>
              <button
                onClick={() => navigate('/login')}
                className="border-2 border-primary text-primary px-8 py-4 rounded-lg text-lg font-semibold hover:bg-primary hover:text-white transition-colors w-full sm:w-auto"
              >
                Login to Dashboard
              </button>
            </motion.div>

            <motion.div
              className="mt-12 grid grid-cols-1 sm:grid-cols-3 gap-8 max-w-4xl mx-auto"
              variants={fadeInUp}
            >
              <div className="text-center">
                <div className="text-3xl font-bold text-primary mb-2">500+</div>
                <div className="text-gray-600">Institutions Trust Us</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-primary mb-2">50K+</div>
                <div className="text-gray-600">Students Served</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-primary mb-2">99.9%</div>
                <div className="text-gray-600">Uptime Guarantee</div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            className="text-center mb-16"
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            variants={fadeInUp}
          >
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
              Powerful Features for Modern Education
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Everything you need to manage leave applications efficiently and transparently
            </p>
          </motion.div>

          <motion.div
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            variants={staggerContainer}
          >
            {features.map((feature, index) => (
              <motion.div
                key={index}
                className="bg-white p-8 rounded-xl shadow-sm hover:shadow-md transition-shadow border border-gray-100"
                variants={fadeInUp}
              >
                <div className="text-primary mb-4">{feature.icon}</div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            className="text-center mb-16"
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            variants={fadeInUp}
          >
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
              How It Works
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Simple, streamlined process from application to approval
            </p>
          </motion.div>

          <motion.div
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8"
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            variants={staggerContainer}
          >
            {steps.map((step, index) => (
              <motion.div
                key={index}
                className="text-center relative"
                variants={fadeInUp}
              >
                <div className="bg-primary text-white w-16 h-16 rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-4">
                  {step.number}
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">{step.title}</h3>
                <p className="text-gray-600">{step.description}</p>

                {/* Connector line for desktop */}
                {index < steps.length - 1 && (
                  <div className="hidden lg:block absolute top-8 left-full w-full h-0.5 bg-gray-200 transform -translate-y-1/2" />
                )}
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* User Roles Section */}
      <section id="roles" className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            className="text-center mb-16"
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            variants={fadeInUp}
          >
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
              Designed for Every User
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Tailored experiences for students, teachers, and administrators
            </p>
          </motion.div>

          <motion.div
            className="grid grid-cols-1 lg:grid-cols-3 gap-8"
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            variants={staggerContainer}
          >
            {userRoles.map((role, index) => (
              <motion.div
                key={index}
                className="bg-white p-8 rounded-xl shadow-sm hover:shadow-md transition-shadow border border-gray-100"
                variants={fadeInUp}
              >
                <div className="text-primary mb-6">{role.icon}</div>
                <h3 className="text-2xl font-semibold text-gray-900 mb-4">{role.title}</h3>
                <p className="text-gray-600 mb-6">{role.description}</p>
                <ul className="space-y-2">
                  {role.features.map((feature, featureIndex) => (
                    <li key={featureIndex} className="flex items-center text-gray-600">
                      <CheckCircle className="h-5 w-5 text-success mr-3 flex-shrink-0" />
                      {feature}
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            className="text-center mb-16"
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            variants={fadeInUp}
          >
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
              Annual Membership Plans
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Get <strong>₹10 off</strong> on all annual subscriptions. Simple yearly pricing for everyone.
            </p>
          </motion.div>

          <motion.div
            className="grid grid-cols-1 md:grid-cols-3 gap-8"
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            variants={staggerContainer}
          >
            {/* Students Card */}
            <motion.div
              className="bg-gray-50 rounded-2xl p-8 border border-gray-100 hover:shadow-xl transition-all duration-300 relative overflow-hidden group"
              variants={fadeInUp}
            >
              <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                <GraduationCap className="w-24 h-24 text-primary" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-6 relative z-10">Students</h3>
              <div className="space-y-6 relative z-10">
                <div className="flex justify-between items-center border-b border-gray-200 pb-4">
                  <div>
                    <span className="text-gray-600 font-medium block">Govt. School</span>
                    <span className="text-xs text-green-600 font-semibold bg-green-100 px-2 py-0.5 rounded-full">Save ₹10</span>
                  </div>
                  <div className="text-right">
                    <div className="text-sm text-gray-400 line-through">₹120</div>
                    <span className="text-3xl font-bold text-primary">₹110</span>
                    <span className="text-xs text-gray-500 block">/year</span>
                  </div>
                </div>
                <div className="flex justify-between items-center border-b border-gray-200 pb-4">
                  <div>
                    <span className="text-gray-600 font-medium block">Pvt. College</span>
                    <span className="text-xs text-green-600 font-semibold bg-green-100 px-2 py-0.5 rounded-full">Save ₹10</span>
                  </div>
                  <div className="text-right">
                    <div className="text-sm text-gray-400 line-through">₹240</div>
                    <span className="text-3xl font-bold text-primary">₹230</span>
                    <span className="text-xs text-gray-500 block">/year</span>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Faculty Card */}
            <motion.div
              className="bg-gray-50 rounded-2xl p-8 border border-gray-100 hover:shadow-xl transition-all duration-300 relative overflow-hidden group"
              variants={fadeInUp}
            >
              <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                <Users className="w-24 h-24 text-blue-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-6 relative z-10">Faculty</h3>
              <div className="space-y-6 relative z-10">
                <div className="flex justify-between items-center border-b border-gray-200 pb-4">
                  <div>
                    <span className="text-gray-600 font-medium block">School Teacher</span>
                    <span className="text-xs text-green-600 font-semibold bg-green-100 px-2 py-0.5 rounded-full">Save ₹10</span>
                  </div>
                  <div className="text-right">
                    <div className="text-sm text-gray-400 line-through">₹240</div>
                    <span className="text-3xl font-bold text-blue-600">₹230</span>
                    <span className="text-xs text-gray-500 block">/year</span>
                  </div>
                </div>
                <div className="flex justify-between items-center border-b border-gray-200 pb-4">
                  <div>
                    <span className="text-gray-600 font-medium block">Pvt. College Teacher</span>
                    <span className="text-xs text-green-600 font-semibold bg-green-100 px-2 py-0.5 rounded-full">Save ₹10</span>
                  </div>
                  <div className="text-right">
                    <div className="text-sm text-gray-400 line-through">₹360</div>
                    <span className="text-3xl font-bold text-blue-600">₹350</span>
                    <span className="text-xs text-gray-500 block">/year</span>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Administration Card */}
            <motion.div
              className="bg-gray-900 text-white rounded-2xl p-8 border border-gray-800 hover:shadow-xl transition-all duration-300 relative overflow-hidden group transform md:-translate-y-4"
              variants={fadeInUp}
            >
              <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                <Shield className="w-24 h-24 text-white" />
              </div>
              <div className="absolute top-0 left-1/2 transform -translate-x-1/2 bg-gradient-to-r from-yellow-400 to-yellow-600 text-black text-xs font-bold px-3 py-1 rounded-b-lg">
                BEST VALUE
              </div>
              <h3 className="text-2xl font-bold text-white mb-6 relative z-10">Administration</h3>
              <div className="space-y-6 relative z-10">
                <div className="flex justify-between items-center border-b border-gray-700 pb-4">
                  <div>
                    <span className="text-gray-300 font-medium block">Headmaster</span>
                    <span className="text-xs text-yellow-400 font-semibold border border-yellow-400/30 px-2 py-0.5 rounded-full">Save ₹10</span>
                  </div>
                  <div className="text-right">
                    <div className="text-sm text-gray-500 line-through">₹600</div>
                    <span className="text-3xl font-bold text-white">₹590</span>
                    <span className="text-xs text-gray-400 block">/year</span>
                  </div>
                </div>
                <div className="flex justify-between items-center border-b border-gray-700 pb-4">
                  <div>
                    <span className="text-gray-300 font-medium block">HOD</span>
                    <span className="text-xs text-yellow-400 font-semibold border border-yellow-400/30 px-2 py-0.5 rounded-full">Save ₹10</span>
                  </div>
                  <div className="text-right">
                    <div className="text-sm text-gray-500 line-through">₹600</div>
                    <span className="text-3xl font-bold text-white">₹590</span>
                    <span className="text-xs text-gray-400 block">/year</span>
                  </div>
                </div>
                <div className="flex justify-between items-center border-b border-gray-700 pb-4">
                  <div>
                    <span className="text-gray-300 font-medium block">Principal</span>
                    <span className="text-xs text-yellow-400 font-semibold border border-yellow-400/30 px-2 py-0.5 rounded-full">Save ₹10</span>
                  </div>
                  <div className="text-right">
                    <div className="text-sm text-gray-500 line-through">₹1200</div>
                    <span className="text-3xl font-bold text-yellow-400">₹1190</span>
                    <span className="text-xs text-gray-400 block">/year</span>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial="initial"
              whileInView="animate"
              viewport={{ once: true }}
              variants={fadeInUp}
            >
              <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-6">
                Why Choose StuLev?
              </h2>
              <p className="text-xl text-gray-600 mb-8">
                Transform your institution's leave management with our comprehensive digital solution.
              </p>

              <div className="space-y-6">
                <div className="flex items-start space-x-4">
                  <div className="bg-success/10 p-2 rounded-lg">
                    <CheckCircle className="h-6 w-6 text-success" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">Reduce Administrative Burden</h3>
                    <p className="text-gray-600">Automate repetitive tasks and reduce paperwork by up to 80%</p>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="bg-success/10 p-2 rounded-lg">
                    <CheckCircle className="h-6 w-6 text-success" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">Improve Transparency</h3>
                    <p className="text-gray-600">Real-time tracking and notifications keep everyone informed</p>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="bg-success/10 p-2 rounded-lg">
                    <CheckCircle className="h-6 w-6 text-success" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">Enhanced Analytics</h3>
                    <p className="text-gray-600">Data-driven insights for better decision making</p>
                  </div>
                </div>
              </div>
            </motion.div>

            <motion.div
              className="relative"
              initial="initial"
              whileInView="animate"
              viewport={{ once: true }}
              variants={fadeInUp}
            >
              <div className="bg-gradient-to-br from-primary/10 to-secondary/10 rounded-2xl p-8">
                <div className="grid grid-cols-2 gap-6">
                  <div className="bg-white p-6 rounded-xl shadow-sm text-center">
                    <div className="text-3xl font-bold text-primary mb-2">95%</div>
                    <div className="text-gray-600 text-sm">Time Saved</div>
                  </div>
                  <div className="bg-white p-6 rounded-xl shadow-sm text-center">
                    <div className="text-3xl font-bold text-primary mb-2">24/7</div>
                    <div className="text-gray-600 text-sm">Availability</div>
                  </div>
                  <div className="bg-white p-6 rounded-xl shadow-sm text-center">
                    <div className="text-3xl font-bold text-primary mb-2">100%</div>
                    <div className="text-gray-600 text-sm">Digital Process</div>
                  </div>
                  <div className="bg-white p-6 rounded-xl shadow-sm text-center">
                    <div className="text-3xl font-bold text-primary mb-2">0</div>
                    <div className="text-gray-600 text-sm">Paperwork</div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-primary to-secondary">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            variants={fadeInUp}
          >
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-6">
              Ready to Transform Your Institution?
            </h2>
            <p className="text-xl text-white/90 mb-8 max-w-3xl mx-auto">
              Join hundreds of educational institutions already using StuLev to streamline their leave management process.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <button
                onClick={() => navigate('/register')}
                className="bg-white text-primary px-8 py-4 rounded-lg text-lg font-semibold hover:bg-gray-100 transition-colors flex items-center space-x-2 w-full sm:w-auto"
              >
                <span>Start Your Free Trial</span>
                <ArrowRight className="h-5 w-5" />
              </button>
              <button
                onClick={() => navigate('/login')}
                className="border-2 border-white text-white px-8 py-4 rounded-lg text-lg font-semibold hover:bg-white hover:text-primary transition-colors w-full sm:w-auto"
              >
                Login to Dashboard
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {/* Brand */}
            <div className="col-span-1 md:col-span-2">
              <div className="flex items-center space-x-2 mb-4">
                <div className="h-10 w-10 rounded-full bg-primary flex items-center justify-center text-white font-bold text-lg">
                  SL
                </div>
                <span className="text-2xl font-bold">StuLev</span>
              </div>
              <p className="text-gray-400 mb-4 max-w-md">
                Modern leave management system designed specifically for educational institutions.
                Streamline your processes and improve efficiency.
              </p>
              <div className="text-sm text-gray-400">
                © 2024 StuLev. All rights reserved.
              </div>
            </div>

            {/* Quick Links */}
            <div>
              <h3 className="text-lg font-semibold mb-4">Quick Links</h3>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#features" className="hover:text-white transition-colors">Features</a></li>
                <li><a href="#how-it-works" className="hover:text-white transition-colors">How it Works</a></li>
                <li><a href="#roles" className="hover:text-white transition-colors">User Roles</a></li>
                <li><a href="#pricing" className="hover:text-white transition-colors">Pricing</a></li>
                <li><button onClick={() => navigate('/login')} className="hover:text-white transition-colors">Login</button></li>
              </ul>
            </div>

            {/* Support */}
            <div>
              <h3 className="text-lg font-semibold mb-4">Support</h3>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#" className="hover:text-white transition-colors">Help Center</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Documentation</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Contact Us</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Privacy Policy</a></li>
              </ul>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
