import React from 'react';
import { Phone, MapPin, Mail, Clock, Heart } from 'lucide-react';
import { RestaurantLogo } from '../common/RestaurantLogo';
import { useLanguage } from '../../context/LanguageContext';

export const OthersPage = () => {
  const { language } = useLanguage();
  const isEnglish = language === 'en';

  const text = {
    about: isEnglish ? 'About Us' : 'Kuhusu Sisi',
    description: isEnglish
      ? 'Holland Restaurant is a modern restaurant offering quality Tanzanian traditional and international dishes. We take pride in cleanliness, natural ingredients, authentic flavours, and fast delivery wherever you are in the city.'
      : 'Holland Restaurant ni mgahawa wa kisasa unaotoa huduma bora za vyakula asilia vya Kitanzania na kimataifa. Tunajivunia usafi, viungo asilia vyenye ladha halisi, na usafirishaji wa haraka popote ulipo jijini.',
    workingHours: isEnglish ? 'Working Hours' : 'Muda wa Kazi',
    hours: isEnglish
      ? 'Monday – Sunday: 8:00 AM – 11:00 PM. The kitchen operates continuously.'
      : 'Jumatatu – Jumapili: Saa 2:00 Asubuhi – Saa 5:00 Usiku. Jiko linapika mfululizo.',
    location: isEnglish ? 'Location' : 'Mahali Tulipo',
    contact: isEnglish ? 'Contact & Phone Orders' : 'Mawasiliano & Oda za Simu',
    officialEmail: isEnglish ? 'Official Email' : 'Barua Pepe Rasmi',
    thankYou: isEnglish
      ? 'Thank you for choosing our services. Enjoy delicious and fresh food every day!'
      : 'Asante kwa kuchagua huduma zetu. Furahia chakula kitamu na safi kila siku!',
    slogan: isEnglish
      ? 'Holland Restaurant – The Taste of Home'
      : 'Holland Restaurant – Ladha ya Nyumbani',
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in pb-16">
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-xs">
        <div className="flex items-center gap-3 mb-3">
          <RestaurantLogo className="w-14 h-14 border border-amber-200 shadow-sm" />
          <div>
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">
              {text.about}
            </span>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              HOLLAND RESTAURANT
            </h1>
          </div>
        </div>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-medium">
          {text.description}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs space-y-2">
          <div className="flex items-center gap-2 text-amber-600 font-bold text-sm">
            <Clock className="w-4 h-4" />
            <span>{text.workingHours}</span>
          </div>
          <p className="text-xs text-slate-600">{text.hours}</p>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs space-y-2">
          <div className="flex items-center gap-2 text-emerald-600 font-bold text-sm">
            <MapPin className="w-4 h-4" />
            <span>{text.location}</span>
          </div>
          <p className="text-xs text-slate-600">
            Holland Plaza, Mikocheni B, Mwai Kibaki Road, Dar es Salaam, Tanzania.
          </p>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs space-y-2">
          <div className="flex items-center gap-2 text-blue-600 font-bold text-sm">
            <Phone className="w-4 h-4" />
            <span>{text.contact}</span>
          </div>
          <p className="text-xs text-slate-600">
            Phone / WhatsApp: +255 712 345 678 or +255 788 000 111.
          </p>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs space-y-2">
          <div className="flex items-center gap-2 text-purple-600 font-bold text-sm">
            <Mail className="w-4 h-4" />
            <span>{text.officialEmail}</span>
          </div>
          <p className="text-xs text-slate-600">
            info@hollandrestaurant.co.tz / orders@hollandrestaurant.co.tz
          </p>
        </div>
      </div>

      <div className="bg-gradient-to-r from-amber-500 to-orange-500 rounded-3xl p-6 text-white text-center space-y-2 shadow-md">
        <Heart className="w-8 h-8 mx-auto text-white/90 fill-white" />
        <h3 className="text-base font-black">{text.slogan}</h3>
        <p className="text-xs text-amber-100 max-w-md mx-auto">
          {text.thankYou}
        </p>
      </div>
    </div>
  );
};
