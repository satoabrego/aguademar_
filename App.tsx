import React, { useState, useEffect, useRef, ReactNode, FormEvent } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import { DayPicker, DateRange } from 'react-day-picker';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import 'react-day-picker/style.css';
import {
  Menu,
  User,
  Calendar,
  Users,
  Waves,
  Umbrella,
  ConciergeBell,
  Sparkles,
  Globe,
  Camera,
  X,
  CheckCircle2,
  Facebook,
  Instagram,
  Loader2
} from 'lucide-react';

// Reusable animation wrapper for scroll-triggered fade-ins
const FadeIn = ({ children, delay = 0, className = "" }: { children: ReactNode, delay?: number, className?: string, key?: any }) => (
  <motion.div
    initial={{ opacity: 0, y: 30 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: "-50px" }}
    transition={{ duration: 0.7, delay, ease: [0.21, 0.47, 0.32, 0.98] }}
    className={className}
  >
    {children}
  </motion.div>
);

const AirbnbIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 448 512" fill="currentColor" className={className}>
    <path d="M224 373.12c-25.24-31.67-40.08-59.43-45-83.18-22.55-88 112.61-88 90.06 0-5.45 24.25-20.29 52-45.06 83.18zM173.08 73.83c50.86-76.24 116.32-76.24 167.18 0 41.65 62.58 40.11 189.09-17.61 258.36-39.71 47.63-80.9 81.09-98.65 81.09-17.76 0-58.94-33.47-98.65-81.09-57.72-69.27-59.26-195.78-17.61-258.36z"/>
  </svg>
);

const BookingIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm-1.093 17.52h-3.44V6.453h3.813c1.787 0 2.96.347 3.52 1.04.56.693.84 1.627.84 2.8 0 .827-.16 1.52-.48 2.08-.32.56-.8.987-1.44 1.28v.08c.853.213 1.493.64 1.92 1.28.427.64.64 1.493.64 2.56 0 1.28-.32 2.267-.96 2.96-.64.693-1.893 1.04-3.76 1.04h-.653zm1.12-5.12h-1.12v-3.68h1.067c.747 0 1.253.16 1.52.48.267.32.4.827.4 1.52 0 .64-.133 1.12-.4 1.413-.267.293-.76.44-1.467.44zm.213 4.053c.8 0 1.333-.187 1.6-.56.267-.373.4-1.013.4-1.92 0-.853-.133-1.44-.4-1.76-.267-.32-.8-.48-1.6-.48h-1.333v4.72h1.333z"/>
  </svg>
);

export default function App() {
  // States for interactivity
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [isReservationModalOpen, setIsReservationModalOpen] = useState(false);
  const [reservationSuccess, setReservationSuccess] = useState(false);
  const [isCheckingAvailability, setIsCheckingAvailability] = useState(false);
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);
  const [dateError, setDateError] = useState(false);
  const [monthsToShow, setMonthsToShow] = useState(2);
  const [popoverCoords, setPopoverCoords] = useState({ top: 0, left: 0, width: 0, position: 'bottom' as 'top' | 'bottom' });
  const dateTriggerRef = useRef<HTMLDivElement>(null);
  const datePickerRef = useRef<HTMLDivElement>(null);
  
  // Form states
  const [dateRange, setDateRange] = useState<DateRange | undefined>();
  const [guests, setGuests] = useState('');

  // Handle responsive months and positioning
  useEffect(() => {
    const handleResize = () => {
      setMonthsToShow(window.innerWidth < 1024 ? 1 : 2);
      if (isDatePickerOpen) updatePopoverPosition();
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [isDatePickerOpen]);

  const updatePopoverPosition = () => {
    if (!dateTriggerRef.current) return;
    const rect = dateTriggerRef.current.getBoundingClientRect();
    const scrollY = window.scrollY;
    const viewportHeight = window.innerHeight;
    const calendarHeight = 400; // Altura estimada del calendario

    let position: 'top' | 'bottom' = 'bottom';
    let top = rect.bottom + scrollY + 12;

    // Si no cabe abajo, lo ponemos arriba
    if (rect.bottom + calendarHeight > viewportHeight && rect.top > calendarHeight) {
      position = 'top';
      top = rect.top + scrollY - calendarHeight - 12;
    }

    setPopoverCoords({
      top,
      left: rect.left,
      width: rect.width,
      position
    });
  };

  useEffect(() => {
    if (isDatePickerOpen) {
      updatePopoverPosition();
      // Bloquear scroll en mobile cuando el modal está abierto
      if (window.innerWidth < 768) {
        document.body.style.overflow = 'hidden';
      }
    } else {
      document.body.style.overflow = 'unset';
    }
  }, [isDatePickerOpen]);

  // Handle Escape key
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsDatePickerOpen(false);
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, []);

  // Handle click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        datePickerRef.current && 
        !datePickerRef.current.contains(event.target as Node) &&
        dateTriggerRef.current &&
        !dateTriggerRef.current.contains(event.target as Node)
      ) {
        setIsDatePickerOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Lock body scroll when any modal is open
  useEffect(() => {
    if (selectedImage || isMenuOpen || isUserModalOpen || isReservationModalOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => { document.body.style.overflow = 'unset'; };
  }, [selectedImage, isMenuOpen, isUserModalOpen, isReservationModalOpen]);

  const handleReserve = (e: FormEvent) => {
    e.preventDefault();
    if (!dateRange?.from || !dateRange?.to) {
      setDateError(true);
      setTimeout(() => setDateError(false), 3000);
      return;
    }
    setDateError(false);
    setIsCheckingAvailability(true);
    
    // Simular validación de disponibilidad en el backend
    setTimeout(() => {
      setIsCheckingAvailability(false);
      setIsReservationModalOpen(true);
      setReservationSuccess(false);
    }, 1500);
  };

  const confirmReservation = () => {
    setReservationSuccess(true);
    setTimeout(() => {
      setIsReservationModalOpen(false);
      setDateRange(undefined);
      setGuests('');
    }, 2500);
  };

  const scrollToSection = (id: string) => {
    setIsMenuOpen(false);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="bg-background-light dark:bg-background-dark text-slate-900 dark:text-slate-100 antialiased font-display min-h-screen selection:bg-primary/20">
      {/* Header */}
      <header className="fixed top-0 w-full z-40 bg-white/80 dark:bg-background-dark/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 transition-all duration-300">
        <div className="max-w-7xl mx-auto flex items-center justify-between p-4 md:px-8">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsMenuOpen(true)}
              className="p-1 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              aria-label="Open menu"
            >
              <Menu className="w-6 h-6 text-slate-900 dark:text-slate-100" />
            </button>
            <h2 
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="text-xl font-bold tracking-tight uppercase cursor-pointer"
            >
              Agua de Mar
            </h2>
          </div>
          <div className="flex items-center gap-6">
            <button
              onClick={() => scrollToSection('experiencia')}
              className="hidden md:block text-sm font-medium tracking-wide uppercase hover:text-primary transition-colors cursor-pointer"
            >
              Experiencia
            </button>
            <button
              onClick={() => scrollToSection('apartamentos')}
              className="hidden md:block text-sm font-medium tracking-wide uppercase hover:text-primary transition-colors cursor-pointer"
            >
              Apartamentos
            </button>
            <button 
              onClick={() => setIsUserModalOpen(true)}
              className="flex items-center justify-center p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              aria-label="User profile"
            >
              <User className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative h-[100dvh] min-h-[700px] w-full flex items-center justify-center overflow-hidden bg-[#0a0f1a]">
        <motion.img
          initial={{ scale: 1.15, opacity: 0 }}
          animate={{ scale: 1.1, opacity: 1 }}
          transition={{ duration: 2, ease: "easeOut" }}
          className="absolute inset-0 w-full h-full object-cover object-center"
          alt="Calm ocean horizon"
          src="/Gemini_Generated_Image_muerqwmuerqwmuer-1.png"
        />
        <div className="absolute inset-0 hero-gradient"></div>
        <div className="relative z-10 text-center px-6 max-w-4xl mx-auto mt-20">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-white text-5xl md:text-7xl font-light leading-tight tracking-tight mb-6"
          >
            El mar como banda sonora de tu descanso
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="text-white/90 text-lg md:text-xl font-light tracking-wide mb-12 max-w-2xl mx-auto"
          >
            Apartamentos de diseño frente al horizonte
          </motion.p>

          {/* Floating Booking Bar */}
          <motion.form 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            onSubmit={handleReserve}
            className="w-full max-w-3xl mx-auto bg-slate-900/90 dark:bg-slate-800/90 backdrop-blur-md p-2 rounded-2xl shadow-2xl flex flex-col md:flex-row items-stretch gap-1 border border-white/10"
          >
            <div 
              className={`flex-[2] flex items-center w-full px-6 py-4 md:py-5 border-b md:border-b-0 md:border-r border-white/10 cursor-pointer relative transition-all duration-300 ${dateError ? 'bg-red-500/10' : 'hover:bg-white/5'}`}
              onClick={() => setIsDatePickerOpen(!isDatePickerOpen)}
              ref={dateTriggerRef}
            >
              <Calendar className={`w-5 h-5 mr-4 shrink-0 ${dateError ? 'text-red-400' : 'text-primary'}`} />
              <div className="flex flex-col w-full text-left">
                <span className={`text-[9px] uppercase tracking-[0.2em] font-bold mb-1 ${dateError ? 'text-red-400' : 'text-slate-400'}`}>Fechas de estancia</span>
                <div className="flex items-center w-full">
                  <div className="w-full text-sm font-medium text-white">
                    {dateRange?.from ? (
                      dateRange.to ? (
                        <>
                          {format(dateRange.from, "dd MMM", { locale: es })} - {format(dateRange.to, "dd MMM", { locale: es })}
                        </>
                      ) : (
                        format(dateRange.from, "dd MMM", { locale: es })
                      )
                    ) : (
                      <span className={dateError ? 'text-red-300' : 'text-slate-300'}>
                        {dateError ? 'Selecciona llegada y salida' : 'Seleccionar fechas'}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Portal-based Date Picker */}
            {typeof document !== 'undefined' && createPortal(
              <AnimatePresence>
                {isDatePickerOpen && (
                  <>
                    {/* Backdrop for mobile */}
                    <motion.div 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="fixed inset-0 bg-black/40 backdrop-blur-[2px] z-[998] md:hidden"
                      onClick={() => setIsDatePickerOpen(false)}
                    />
                    
                    {/* Calendar Container */}
                    <motion.div 
                      ref={datePickerRef}
                      initial={window.innerWidth < 768 ? { y: '100%' } : { opacity: 0, y: popoverCoords.position === 'bottom' ? 10 : -10, scale: 0.95 }}
                      animate={window.innerWidth < 768 ? { y: 0 } : { opacity: 1, y: 0, scale: 1 }}
                      exit={window.innerWidth < 768 ? { y: '100%' } : { opacity: 0, y: popoverCoords.position === 'bottom' ? 10 : -10, scale: 0.95 }}
                      transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                      className={`
                        fixed z-[999] bg-white dark:bg-slate-800 p-6 rounded-t-3xl md:rounded-2xl shadow-2xl border border-slate-100 dark:border-slate-700
                        w-full md:w-auto max-w-[95vw] md:max-w-none
                        bottom-0 left-0 md:bottom-auto md:left-auto
                        max-h-[90vh] overflow-y-auto
                      `}
                      style={window.innerWidth >= 768 ? { 
                        top: popoverCoords.top,
                        left: popoverCoords.left,
                        transformOrigin: popoverCoords.position === 'bottom' ? 'top left' : 'bottom left'
                      } : {}}
                      onClick={(e) => e.stopPropagation()}
                    >
                      {/* Mobile Indicator */}
                      <div className="w-12 h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full mx-auto mb-6 md:hidden" />
                      
                      <div className="flex justify-between items-center mb-4 md:hidden">
                        <h4 className="text-lg font-bold">Seleccionar fechas</h4>
                        <button type="button" onClick={() => setIsDatePickerOpen(false)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-full">
                          <X className="w-5 h-5" />
                        </button>
                      </div>

                      <DayPicker
                        mode="range"
                        selected={dateRange}
                        onSelect={(range) => {
                          setDateRange(range);
                          // Solo cerramos el modal si el rango está completo (tiene inicio y fin)
                          // y son fechas distintas para asegurar que el usuario ha elegido un periodo válido
                          if (range?.from && range?.to && range.from.getTime() !== range.to.getTime()) {
                            // Pequeño delay para que el usuario vea la selección antes de cerrar
                            setTimeout(() => {
                              setIsDatePickerOpen(false);
                              setDateError(false);
                            }, 200);
                          }
                        }}
                        disabled={{ before: new Date() }}
                        locale={es}
                        numberOfMonths={monthsToShow}
                        pagedNavigation
                        className="text-slate-900 dark:text-slate-100"
                      />
                      
                      {/* Mobile Footer Info */}
                      <div className="mt-6 pt-6 border-t border-slate-100 dark:border-slate-700 md:hidden flex justify-between items-center">
                        <div className="text-xs text-slate-500">
                          {dateRange?.from && !dateRange.to && "Selecciona fecha de salida"}
                          {dateRange?.from && dateRange.to && "Rango seleccionado"}
                        </div>
                        <button 
                          type="button"
                          onClick={() => setIsDatePickerOpen(false)}
                          className="bg-primary text-white px-6 py-2 rounded-lg text-xs font-bold uppercase tracking-widest"
                        >
                          Listo
                        </button>
                      </div>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>,
              document.body
            )}
            <div className="flex-1 flex items-center w-full px-6 py-4 md:py-5 hover:bg-white/5 transition-colors cursor-pointer">
              <Users className="w-5 h-5 text-primary mr-4 shrink-0" />
              <div className="flex flex-col w-full relative text-left">
                <span className="text-[9px] uppercase tracking-[0.2em] text-slate-400 font-bold mb-1">Huéspedes</span>
                <select
                  className="bg-transparent border-none p-0 focus:ring-0 focus:outline-none w-full text-sm font-medium text-white appearance-none cursor-pointer"
                  value={guests}
                  onChange={(e) => setGuests(e.target.value)}
                  required
                >
                  <option value="" disabled hidden className="bg-slate-800">Seleccionar</option>
                  <option value="1" className="bg-slate-800">1 Huésped</option>
                  <option value="2" className="bg-slate-800">2 Huéspedes</option>
                  <option value="3" className="bg-slate-800">3 Huéspedes</option>
                  <option value="4" className="bg-slate-800">4 Huéspedes</option>
                  <option value="5" className="bg-slate-800">5 Huéspedes</option>
                  <option value="6+" className="bg-slate-800">6+ Huéspedes</option>
                </select>
              </div>
            </div>
            <button 
              type="submit"
              disabled={isCheckingAvailability}
              style={{ fontFamily: 'Arial, sans-serif' }}
              className="w-full md:w-auto bg-primary text-white px-10 py-4 md:py-5 rounded-xl font-bold uppercase tracking-[0.2em] text-[10px] hover:bg-primary/90 active:scale-95 transition-all cursor-pointer shrink-0 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isCheckingAvailability ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Verificando...
                </>
              ) : (
                'Reservar'
              )}
            </button>
          </motion.form>
        </div>
      </section>

      {/* Intro Section */}
      <section id="experiencia" className="bg-warm-sand dark:bg-slate-900 py-24 md:py-40 px-6">
        <FadeIn className="max-w-3xl mx-auto text-center">
          <span className="text-primary uppercase tracking-[0.3em] text-xs font-bold mb-8 block">
            Experiencia Vital
          </span>
          <h2 className="text-3xl md:text-5xl font-light text-slate-800 dark:text-slate-100 leading-snug italic mb-10">
            "Donde el tiempo se detiene y el ritmo del océano dicta sus horas."
          </h2>
          <div className="w-12 h-[1px] bg-slate-400 mx-auto mb-10"></div>
          <p className="text-slate-600 dark:text-slate-400 text-lg md:text-xl font-light leading-relaxed">
            Sienta cómo el ritmo del océano dicta sus horas. Un refugio de calma
            diseñado para reconectar con lo esencial, envuelto en la calidez de
            la arena y la luz mediterránea. Agua de Mar no es solo un destino,
            es un estado de ánimo.
          </p>
        </FadeIn>
      </section>

      {/* Gallery Section */}
      <section id="apartamentos" className="py-24 bg-white dark:bg-background-dark overflow-hidden">
        <div className="max-w-7xl mx-auto px-6">
          <FadeIn className="flex flex-col md:flex-row justify-between items-end mb-16 gap-4">
            <div>
              <h3 className="text-4xl font-light tracking-tight mb-4 text-slate-900 dark:text-slate-100">
                Espacios con Alma
              </h3>
              <p className="text-slate-500 max-w-md">
                Diseño minimalista que rinde homenaje a la pureza de los
                materiales naturales.
              </p>
            </div>
            <button
              onClick={() => scrollToSection('apartamentos')}
              className="text-xs font-bold uppercase tracking-widest border-b border-primary pb-1 text-primary hover:text-primary/80 transition-colors cursor-pointer"
            >
              Ver todos los apartamentos
            </button>
          </FadeIn>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
            <FadeIn delay={0.1} className="md:col-span-8 group cursor-pointer" >
              <div 
                className="relative overflow-hidden rounded-xl aspect-[16/10]"
                onClick={() => setSelectedImage("https://lh3.googleusercontent.com/aida-public/AB6AXuAzZpMOR5KogdWHeQertkRjQ6yWOo1wSmvGA4EavyDiZ21SLvGBO9JgaC3bzLn_ESOZsvMYSi_kp4E_CPsZsNUX3FIPLzfYA5ur3k8-H3DGu2LbJElSfNkcasYeeFqZ1vhbm4zG2cO3Zhw8a0Pz7zX84Y0bPyVPISV7uPqwrZxmyXsCJ8UjrEIFkGWmN_pgl9VlQsg1tsLVwyp2nPwEZpk2Eab_zB0eoZbE3KbcdR7FYW-6jWsQ_dppLRp8OPgPFsGYDO9k06B6DOw")}
              >
                <img
                  className="object-cover w-full h-full transition-transform duration-700 group-hover:scale-105"
                  alt="Luxury living room with large windows facing the ocean and linen curtains"
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuAzZpMOR5KogdWHeQertkRjQ6yWOo1wSmvGA4EavyDiZ21SLvGBO9JgaC3bzLn_ESOZsvMYSi_kp4E_CPsZsNUX3FIPLzfYA5ur3k8-H3DGu2LbJElSfNkcasYeeFqZ1vhbm4zG2cO3Zhw8a0Pz7zX84Y0bPyVPISV7uPqwrZxmyXsCJ8UjrEIFkGWmN_pgl9VlQsg1tsLVwyp2nPwEZpk2Eab_zB0eoZbE3KbcdR7FYW-6jWsQ_dppLRp8OPgPFsGYDO9k06B6DOw"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <div className="absolute bottom-6 left-6 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <p className="text-sm font-medium uppercase tracking-widest">
                    Salón Horizonte
                  </p>
                </div>
              </div>
              <p className="mt-4 text-sm font-light italic text-slate-500">
                Luz natural y materiales nobles definen nuestras estancias
                comunes.
              </p>
            </FadeIn>

            <FadeIn delay={0.2} className="md:col-span-4 group cursor-pointer">
              <div 
                className="relative overflow-hidden rounded-xl aspect-[4/5] h-full"
                onClick={() => setSelectedImage("https://lh3.googleusercontent.com/aida-public/AB6AXuDwQfBwXpFTr4ORszPollYpuYhfSoQY4DKyR9sJZCjEeuKEoJvzON5EBoSduX1Dy2xM_KWERoI_L1JOLbZEWJf1THxHgML5__NX6kwcRdGYOOTL21l75Ax_S70Ydyp_Mlc8h0C1L_hCsFWZl5nVGxPS1a_9JSgSuJkgeSH4t--L9ME36DbFXhNsAHO6VLkr3ro1QgLmFNXwGCPfCKVgGaKVccHeahTb5GuJZEbb1FtCT1OkpsduLK0gxFqntmM1HYqq-QvrlO48nNs")}
              >
                <img
                  className="object-cover w-full h-full transition-transform duration-700 group-hover:scale-105"
                  alt="Minimalist bedroom with high quality white linen and wooden details"
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuDwQfBwXpFTr4ORszPollYpuYhfSoQY4DKyR9sJZCjEeuKEoJvzON5EBoSduX1Dy2xM_KWERoI_L1JOLbZEWJf1THxHgML5__NX6kwcRdGYOOTL21l75Ax_S70Ydyp_Mlc8h0C1L_hCsFWZl5nVGxPS1a_9JSgSuJkgeSH4t--L9ME36DbFXhNsAHO6VLkr3ro1QgLmFNXwGCPfCKVgGaKVccHeahTb5GuJZEbb1FtCT1OkpsduLK0gxFqntmM1HYqq-QvrlO48nNs"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <div className="absolute bottom-6 left-6 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <p className="text-sm font-medium uppercase tracking-widest">
                    Suite Serenity
                  </p>
                </div>
              </div>
            </FadeIn>

            <FadeIn delay={0.1} className="md:col-span-4 group cursor-pointer">
              <div 
                className="relative overflow-hidden rounded-xl aspect-[4/5] h-full"
                onClick={() => setSelectedImage("https://lh3.googleusercontent.com/aida-public/AB6AXuBC3MY5B8Tx2bUoOsl3zt1cjWsC9WgpY6xebJipaNUcZt74Xh2t6f7aKM-aPsOkLSW7G3JvzZLVGgzKflYNvtZHGFjBRjcMpizsjuDZRhwSgSXm_p7Pt_vI1vC3GvLMR3pKbSxfvl5QuWDsDMzrnFPbUyaR0ZlGY7DnbVAnt9CTWry5SQFFffysZhhAwZ-QOLOfrmKuiLj5oMOLFKH9WabS3oQsJeBwPx-lZ_vCpq4bKRsg9svC2ffr4lonNjE2XWX0WAElTjUOLcs")}
              >
                <img
                  className="object-cover w-full h-full transition-transform duration-700 group-hover:scale-105"
                  alt="Spa-like bathroom with stone textures and organic soap"
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuBC3MY5B8Tx2bUoOsl3zt1cjWsC9WgpY6xebJipaNUcZt74Xh2t6f7aKM-aPsOkLSW7G3JvzZLVGgzKflYNvtZHGFjBRjcMpizsjuDZRhwSgSXm_p7Pt_vI1vC3GvLMR3pKbSxfvl5QuWDsDMzrnFPbUyaR0ZlGY7DnbVAnt9CTWry5SQFFffysZhhAwZ-QOLOfrmKuiLj5oMOLFKH9WabS3oQsJeBwPx-lZ_vCpq4bKRsg9svC2ffr4lonNjE2XWX0WAElTjUOLcs"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <div className="absolute bottom-6 left-6 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <p className="text-sm font-medium uppercase tracking-widest">
                    Baño de Piedra
                  </p>
                </div>
              </div>
            </FadeIn>

            <FadeIn delay={0.2} className="md:col-span-8 group cursor-pointer relative z-10">
              <div 
                className="relative overflow-hidden rounded-xl aspect-[16/10]"
                onClick={() => setSelectedImage("https://lh3.googleusercontent.com/aida-public/AB6AXuCxSLX7uLLmimaAqkP1YgBpBngP6UbXKGuHL9Bh01CO9C0x7tfqOHNPMRglt1rE7_3t8sWtbdqG7rgwuDaiPFh1iDDwkoYT3X5ZsgzV7d23ufPCO26uzFgZmSG8mGhf5mimamHBoPKrRjUauYYUKLFszp2EnVW9WMC0k0EqLOLtFhx5vdsihiv0o_i17IYUBTXf2Y-19gjYhckMCB5sepQrvFzZl6orvORU-fD-3ZiVF-ZOsdxBWtKzW81JlnXwEkBCgjtGH6c9Evk")}
              >
                <img
                  className="object-cover w-full h-full transition-transform duration-700 group-hover:scale-105"
                  alt="Modern kitchen with marble island and sea view"
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuCxSLX7uLLmimaAqkP1YgBpBngP6UbXKGuHL9Bh01CO9C0x7tfqOHNPMRglt1rE7_3t8sWtbdqG7rgwuDaiPFh1iDDwkoYT3X5ZsgzV7d23ufPCO26uzFgZmSG8mGhf5mimamHBoPKrRjUauYYUKLFszp2EnVW9WMC0k0EqLOLtFhx5vdsihiv0o_i17IYUBTXf2Y-19gjYhckMCB5sepQrvFzZl6orvORU-fD-3ZiVF-ZOsdxBWtKzW81JlnXwEkBCgjtGH6c9Evk"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <div className="absolute bottom-6 left-6 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <p className="text-sm font-medium uppercase tracking-widest">
                    Cocina Gourmet
                  </p>
                </div>
              </div>
            
              <p className="relative z-20 mt-6 ml-8 md:ml-12 text-sm font-light italic text-slate-500">
                Funcionalidad y estética en perfecto equilibrio.
              </p>
            </FadeIn>
          </div>
        </div>
      </section>

      {/* Amenities Section */}
      <section className="py-24 bg-background-light dark:bg-slate-900">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <FadeIn>
            <h3 className="text-3xl font-light tracking-tight mb-16">
              Servicios Exclusivos
            </h3>
          </FadeIn>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-12">
            {[
              { icon: Waves, title: "Infinity Pool", desc: "Vistas infinitas al mar desde nuestra piscina climatizada." },
              { icon: Umbrella, title: "Acceso Privado", desc: "Bajada directa a la playa desde la propiedad." },
              { icon: ConciergeBell, title: "Conserjería", desc: "Atención personalizada las 24 horas del día." },
              { icon: Sparkles, title: "Wellness Center", desc: "Tratamientos orgánicos y zona de relajación." }
            ].map((amenity, i) => (
              <FadeIn key={i} delay={i * 0.1} className="flex flex-col items-center">
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-6 hover:bg-primary/20 transition-colors cursor-default">
                  <amenity.icon className="w-8 h-8 text-primary" />
                </div>
                <h4 className="text-sm font-bold uppercase tracking-widest mb-2">
                  {amenity.title}
                </h4>
                <p className="text-xs text-slate-500 px-4">
                  {amenity.desc}
                </p>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA Section */}
      <section className="relative py-32 bg-slate-900 overflow-hidden">
        <div className="absolute inset-0 opacity-40">
          <img
            className="w-full h-full object-cover"
            alt="Stunning aerial view of a coastal villa at twilight"
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuBHIN52n5k8KB1WudOW5-kXszgAkG8cC-JzProL5brHOfxSx9eI9ITMWQ0ZjmauC3stMQ7TE0GYzr-mQUNv5Fqs5lBvvm1MubJoDqKryRZoY_OkLAzSs5OnFu2fpf3pOWKEH_ioRlJpvsnI3cgSVk4vYLrjVINRgJ5MiHj0RAuifH8SvptYkXBLCchOnoV_bf99wod6laaKpNPOEbvK4852lCDSH7X7WN35GdqRYL6p5fSZkzLNiEAFJSngtDCqqzlDLlGMLLi7qeg"
            referrerPolicy="no-referrer"
          />
        </div>
        <FadeIn className="relative z-10 max-w-4xl mx-auto px-6 text-center">
          <h2 className="text-4xl md:text-6xl font-light text-white mb-8">
            Comience su historia aquí
          </h2>
          <p className="text-white/80 text-lg mb-12 font-light">
            Disponibilidad limitada para la temporada de verano.
          </p>
          <button 
            onClick={() => {
              window.scrollTo({ top: 0, behavior: 'smooth' });
              setTimeout(() => {
                const input = document.querySelector('input[type="date"]') as HTMLInputElement;
                if(input) input.focus();
              }, 800);
            }}
            className="bg-white text-slate-900 px-12 py-5 rounded-lg font-bold uppercase tracking-[0.2em] text-xs hover:bg-primary hover:text-white active:scale-95 transition-all cursor-pointer"
          >
            Reserva tu estancia
          </button>
        </FadeIn>
      </section>

      {/* Footer */}
      <footer className="bg-white dark:bg-background-dark py-16 px-6 border-t border-slate-100 dark:border-slate-800">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start gap-12">
          <div className="max-w-xs">
            <h3 className="text-xl font-bold uppercase tracking-tighter mb-6">
              Agua de Mar
            </h3>
            <p className="text-sm text-slate-500 font-light leading-relaxed">
              Un proyecto de lujo costero que redefine el concepto de refugio
              mediterráneo a través del diseño y la exclusividad.
            </p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-12">
            <div>
              <h5 className="text-xs font-bold uppercase tracking-widest mb-6">
                Navegación
              </h5>
              <ul className="space-y-4 text-sm text-slate-500 font-light">
                <li>
                  <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="hover:text-primary transition-colors cursor-pointer">
                    Inicio
                  </button>
                </li>
                <li>
                  <button onClick={() => scrollToSection('experiencia')} className="hover:text-primary transition-colors cursor-pointer">
                    Experiencia
                  </button>
                </li>
                <li>
                  <button onClick={() => scrollToSection('apartamentos')} className="hover:text-primary transition-colors cursor-pointer">
                    Apartamentos
                  </button>
                </li>
              </ul>
            </div>
            <div>
              <h5 className="text-xs font-bold uppercase tracking-widest mb-6">
                Legal
              </h5>
              <ul className="space-y-4 text-sm text-slate-500 font-light">
                <li><a className="hover:text-primary transition-colors" href="#">Privacidad</a></li>
                <li><a className="hover:text-primary transition-colors" href="#">Cookies</a></li>
                <li><a className="hover:text-primary transition-colors" href="#">Términos</a></li>
              </ul>
            </div>
            <div>
              <h5 className="text-xs font-bold uppercase tracking-widest mb-6">
                Síguenos
              </h5>
              <div className="flex gap-4">
                <a
                  className="w-10 h-10 rounded-full border border-slate-200 dark:border-slate-700 flex items-center justify-center hover:bg-primary hover:text-white hover:scale-110 transition-all"
                  href="#"
                  title="Página Web"
                >
                  <Globe className="w-5 h-5" />
                </a>
                <a
                  className="w-10 h-10 rounded-full border border-slate-200 dark:border-slate-700 flex items-center justify-center hover:bg-primary hover:text-white hover:scale-110 transition-all"
                  href="#"
                  title="Instagram"
                >
                  <Instagram className="w-5 h-5" />
                </a>
                <a
                  className="w-10 h-10 rounded-full border border-slate-200 dark:border-slate-700 flex items-center justify-center hover:bg-primary hover:text-white hover:scale-110 transition-all"
                  href="#"
                  title="Facebook"
                >
                  <Facebook className="w-5 h-5" />
                </a>
              </div>
            </div>
            <div>
              <h5 className="text-xs font-bold uppercase tracking-widest mb-6">
                Plataformas
              </h5>
              <div className="flex gap-4">
                <a
                  className="w-10 h-10 rounded-full border border-slate-200 dark:border-slate-700 flex items-center justify-center hover:bg-primary hover:text-white hover:scale-110 transition-all"
                  href="#"
                  title="Booking.com"
                >
                  <BookingIcon className="w-5 h-5" />
                </a>
                <a
                  className="w-10 h-10 rounded-full border border-slate-200 dark:border-slate-700 flex items-center justify-center hover:bg-primary hover:text-white hover:scale-110 transition-all"
                  href="#"
                  title="Airbnb"
                >
                  <AirbnbIcon className="w-5 h-5" />
                </a>
              </div>
            </div>
          </div>
        </div>
        <div className="max-w-7xl mx-auto mt-16 pt-8 border-t border-slate-100 dark:border-slate-800 flex flex-col md:flex-row justify-between items-center gap-4 text-[10px] text-slate-400 uppercase tracking-[0.2em] text-center md:text-left">
          <span>© 2024 Agua de Mar Luxury Rentals</span>
          <span>Made with passion for the sea</span>
        </div>
      </footer>

      {/* --- MODALS & OVERLAYS --- */}

      {/* Lightbox Modal */}
      <AnimatePresence>
        {selectedImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm"
            onClick={() => setSelectedImage(null)}
          >
            <button
              className="absolute top-6 right-6 text-white/70 hover:text-white transition-colors cursor-pointer p-2"
              onClick={(e) => {
                e.stopPropagation();
                setSelectedImage(null);
              }}
            >
              <X className="w-8 h-8" />
            </button>
            <motion.img
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              src={selectedImage}
              alt="Fullscreen view"
              className="max-w-full max-h-full object-contain rounded-lg shadow-2xl"
              onClick={(e) => e.stopPropagation()}
              referrerPolicy="no-referrer"
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Menu Modal */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-white/95 dark:bg-background-dark/95 backdrop-blur-md flex flex-col items-center justify-center"
          >
            <button
              className="absolute top-6 right-6 text-slate-900 dark:text-white p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors cursor-pointer"
              onClick={() => setIsMenuOpen(false)}
            >
              <X className="w-8 h-8" />
            </button>
            <nav className="flex flex-col items-center gap-8">
              <button onClick={() => { setIsMenuOpen(false); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="text-2xl font-light uppercase tracking-widest hover:text-primary transition-colors cursor-pointer">Inicio</button>
              <button onClick={() => scrollToSection('experiencia')} className="text-2xl font-light uppercase tracking-widest hover:text-primary transition-colors cursor-pointer">Experiencia</button>
              <button onClick={() => scrollToSection('apartamentos')} className="text-2xl font-light uppercase tracking-widest hover:text-primary transition-colors cursor-pointer">Apartamentos</button>
              <button onClick={() => { setIsMenuOpen(false); setIsUserModalOpen(true); }} className="text-2xl font-light uppercase tracking-widest hover:text-primary transition-colors cursor-pointer">Mi Cuenta</button>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>

      {/* User Login/Profile Modal */}
      <AnimatePresence>
        {isUserModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
            onClick={() => setIsUserModalOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white dark:bg-background-dark w-full max-w-md p-8 rounded-2xl shadow-2xl relative"
            >
              <button
                className="absolute top-4 right-4 text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors p-2 cursor-pointer"
                onClick={() => setIsUserModalOpen(false)}
              >
                <X className="w-5 h-5" />
              </button>
              <div className="text-center mb-8">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <User className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-2xl font-light tracking-tight">Acceso Clientes</h3>
                <p className="text-sm text-slate-500 mt-2">Gestione sus reservas y preferencias</p>
              </div>
              <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); setIsUserModalOpen(false); }}>
                <div>
                  <input type="email" placeholder="Correo electrónico" className="w-full px-4 py-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent focus:outline-none focus:ring-2 focus:ring-primary/50" required />
                </div>
                <div>
                  <input type="password" placeholder="Contraseña" className="w-full px-4 py-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent focus:outline-none focus:ring-2 focus:ring-primary/50" required />
                </div>
                <button type="submit" className="w-full bg-primary text-white py-3 rounded-lg font-bold uppercase tracking-widest text-xs hover:bg-primary/90 transition-colors mt-4 cursor-pointer">
                  Iniciar Sesión
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Reservation Confirmation Modal */}
      <AnimatePresence>
        {isReservationModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
            onClick={() => !reservationSuccess && setIsReservationModalOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white dark:bg-background-dark w-full max-w-md p-8 rounded-2xl shadow-2xl relative text-center"
            >
              {!reservationSuccess && (
                <button
                  className="absolute top-4 right-4 text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors p-2 cursor-pointer"
                  onClick={() => setIsReservationModalOpen(false)}
                >
                  <X className="w-5 h-5" />
                </button>
              )}
              
              {reservationSuccess ? (
                <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="py-8">
                  <CheckCircle2 className="w-20 h-20 text-emerald-500 mx-auto mb-6" />
                  <h3 className="text-2xl font-light tracking-tight mb-2">¡Reserva Confirmada!</h3>
                  <p className="text-slate-500">Hemos enviado los detalles a su correo.</p>
                </motion.div>
              ) : (
                <>
                  <h3 className="text-2xl font-light tracking-tight mb-6">Confirmar Reserva</h3>
                  <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-6 mb-8 text-left space-y-4">
                    <div>
                      <p className="text-xs text-slate-500 uppercase tracking-widest font-bold mb-1">Fechas</p>
                      <p className="font-medium">{dateRange?.from && dateRange?.to ? `${format(dateRange.from, "dd MMM yyyy", { locale: es })} al ${format(dateRange.to, "dd MMM yyyy", { locale: es })}` : 'No especificadas'}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500 uppercase tracking-widest font-bold mb-1">Huéspedes</p>
                      <p className="font-medium">{guests ? `${guests} Huésped${guests === '1' ? '' : 'es'}` : 'No especificados'}</p>
                    </div>
                  </div>
                  <button 
                    onClick={confirmReservation}
                    className="w-full bg-primary text-white py-4 rounded-lg font-bold uppercase tracking-widest text-xs hover:bg-primary/90 transition-colors cursor-pointer"
                  >
                    Confirmar y Pagar
                  </button>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
