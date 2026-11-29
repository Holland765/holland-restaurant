import React, { useRef, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useLanguage } from '../../context/LanguageContext';
import { Camera, Lock, Save } from 'lucide-react';

export const PersonalInformation = () => {
  const { currentUser, updateProfile } = useAuth();
  const { showToast } = useToast();
  const { language } = useLanguage();
  const isEnglish = language === 'en';
  const avatarInputRef = useRef(null);

  const text = {
    title: isEnglish ? 'Personal Information' : 'Taarifa Binafsi',
    description: isEnglish
      ? 'Update your personal details, delivery address and password.'
      : 'Badilisha taarifa zako binafsi, anwani ya kufikishiwa chakula, na nenosiri lako.',
    profile: isEnglish ? 'Profile' : 'Wasifu',
    changeProfile: isEnglish
      ? 'Change profile (Choose an image from your device)'
      : 'Badilisha wasifu (Chagua picha kutoka kwenye kifaa)',
    chooseImage: isEnglish ? 'Choose profile picture' : 'Chagua picha ya wasifu',
    username: isEnglish ? 'Username:' : 'Jina la mtumiaji:',
    fullName: isEnglish ? 'Full name:' : 'Jina kamili:',
    email: isEnglish ? 'Email:' : 'Barua pepe:',
    phone: isEnglish ? 'Phone:' : 'Namba ya simu:',
    address: isEnglish ? 'Address (Delivery location):' : 'Anwani (Mahali pa kufikishiwa):',
    password: isEnglish ? 'Password' : 'Nenosiri',
    oldPassword: isEnglish ? 'Old Password:' : 'Nenosiri la zamani:',
    newPassword: isEnglish ? 'New password:' : 'Nenosiri jipya:',
    confirmPassword: isEnglish ? 'Confirm password:' : 'Thibitisha nenosiri:',
    save: isEnglish ? 'SAVE' : 'HIFADHI',
    saving: isEnglish ? 'Saving...' : 'Inahifadhi...',
    imageOnly: isEnglish ? 'Please choose an image file.' : 'Chagua faili la picha.',
    imageTooLarge: isEnglish
      ? 'Image is too large. Choose an image no larger than 8 MB.'
      : 'Picha ni kubwa sana. Chagua picha isiyozidi 8 MB.',
    imageToolUnavailable: isEnglish
      ? 'Image processing is unavailable.'
      : 'Kifaa cha picha hakipatikani',
    imageProcessingFailed: isEnglish
      ? 'The image could not be processed.'
      : 'Picha haikuweza kuchakatwa',
    imageReadFailed: isEnglish
      ? 'The image could not be read.'
      : 'Picha haikuweza kusomwa',
    imageChanged: isEnglish
      ? 'Image changed. Click SAVE to store it.'
      : 'Picha imebadilishwa. Bonyeza HIFADHI ili kuihifadhi.',
    imageError: isEnglish
      ? 'Unable to read the image.'
      : 'Imeshindikana kusoma picha.',
    passwordMismatch: isEnglish
      ? 'New password and confirmation do not match!'
      : 'Nenosiri jipya na uthibitisho haviendani!',
    oldPasswordRequired: isEnglish
      ? 'Please enter your old password to change your password.'
      : 'Tafadhali weka nenosiri la zamani ili kubadilisha nenosiri.',
    saveFailed: isEnglish
      ? 'Failed to save information.'
      : 'Imeshindikana kuhifadhi taarifa.',
    profileSaved: isEnglish
      ? 'Profile information has been saved to your account.'
      : 'Taarifa za wasifu zimehifadhiwa kwenye akaunti yako.',
  };

  const [formData, setFormData] = useState({
    username: currentUser?.username || '@customer',
    fullName: currentUser?.fullName || 'Holland Customer',
    email: currentUser?.email || 'customer@holland.co.tz',
    phone: currentUser?.phone || '0712 345 678',
    address: currentUser?.address || 'Mikocheni B, Mwai Kibaki Road, House #45',
    avatar: currentUser?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&auto=format&fit=crop&q=80',
  });

  const [passwordData, setPasswordData] = useState({
    oldPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [isSaving, setIsSaving] = useState(false);

  const handleAvatarChange = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      showToast(text.imageOnly, 'error');
      return;
    }

    if (file.size > 8 * 1024 * 1024) {
      showToast(text.imageTooLarge, 'error');
      return;
    }

    let bitmap;
    try {
      bitmap = await createImageBitmap(file);
      const maxSize = 600;
      const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      const context = canvas.getContext('2d');
      if (!context) throw new Error(text.imageToolUnavailable);
      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      bitmap.close();
      bitmap = null;

      const compressedImage = await new Promise((resolve, reject) => {
        canvas.toBlob((blob) => {
          if (blob) resolve(blob);
          else reject(new Error(text.imageProcessingFailed));
        }, 'image/jpeg', 0.8);
      });

      const avatar = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error(text.imageReadFailed));
        reader.readAsDataURL(compressedImage);
      });

      setFormData((previous) => ({ ...previous, avatar }));
      showToast(text.imageChanged, 'success');
    } catch (error) {
      console.error('Unable to process profile image:', error);
      showToast(error.message || text.imageError, 'error');
    } finally {
      bitmap?.close();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (passwordData.newPassword) {
      if (passwordData.newPassword !== passwordData.confirmPassword) {
        showToast(text.passwordMismatch, 'error');
        return;
      }
      if (!passwordData.oldPassword) {
        showToast(text.oldPasswordRequired, 'error');
        return;
      }
    }

    setIsSaving(true);
    try {
      const result = await updateProfile(formData);
      if (!result.success) {
        showToast(result.message || text.saveFailed, 'error');
        return;
      }
      setPasswordData({ oldPassword: '', newPassword: '', confirmPassword: '' });
      showToast(text.profileSaved, 'success');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in pb-12">
      <div className="bg-white p-5 sm:p-6 rounded-3xl border border-slate-200/80 shadow-xs">
        <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">
          Holland Restaurant
        </span>
        <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
          {text.title}
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
          {text.description}
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white p-6 sm:p-8 rounded-3xl border-2 border-slate-200/90 shadow-sm space-y-6"
      >
        <div className="flex flex-col items-center justify-center space-y-2 border-b border-slate-100 pb-5">
          <div className="relative group">
            <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-amber-400 shadow-md bg-slate-100">
              <img
                src={formData.avatar}
                alt={formData.fullName}
                className="w-full h-full object-cover"
              />
            </div>
            <button
              type="button"
              onClick={() => avatarInputRef.current?.click()}
              className="absolute bottom-0 right-0 p-2 bg-amber-500 hover:bg-amber-600 text-white rounded-full shadow-md transition-all"
              title={isEnglish ? 'Change Profile' : 'Badilisha Wasifu'}
            >
              <Camera className="w-4 h-4" />
            </button>
          </div>

          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            {text.profile}
          </span>
          <button
            type="button"
            onClick={() => avatarInputRef.current?.click()}
            className="text-xs font-bold text-amber-600 hover:text-amber-700 hover:underline"
          >
            {text.changeProfile}
          </button>
          <input
            ref={avatarInputRef}
            type="file"
            accept="image/*"
            onChange={handleAvatarChange}
            className="hidden"
            aria-label={text.chooseImage}
          />
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              {text.username}
            </label>
            <input
              type="text"
              value={formData.username}
              onChange={(e) => setFormData({ ...formData, username: e.target.value })}
              required
              className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs sm:text-sm font-semibold focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              {text.fullName}
            </label>
            <input
              type="text"
              value={formData.fullName}
              onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
              required
              className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs sm:text-sm font-semibold focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {text.email}
              </label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
                className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs sm:text-sm font-semibold focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {text.phone}
              </label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                required
                className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs sm:text-sm font-semibold focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              {text.address}
            </label>
            <input
              type="text"
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              required
              className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs sm:text-sm font-semibold focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 space-y-3">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-amber-500" />
            <span className="text-xs font-black uppercase text-slate-700 tracking-wider">
              {text.password}
            </span>
          </div>

          <div className="space-y-3 bg-slate-50 p-4 rounded-2xl border border-slate-200/80">
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">
                {text.oldPassword}
              </label>
              <input
                type="password"
                value={passwordData.oldPassword}
                onChange={(e) =>
                  setPasswordData({ ...passwordData, oldPassword: e.target.value })
                }
                placeholder="••••••••"
                className="w-full px-3.5 py-2 rounded-xl bg-white border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  {text.newPassword}
                </label>
                <input
                  type="password"
                  value={passwordData.newPassword}
                  onChange={(e) =>
                    setPasswordData({ ...passwordData, newPassword: e.target.value })
                  }
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2 rounded-xl bg-white border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  {text.confirmPassword}
                </label>
                <input
                  type="password"
                  value={passwordData.confirmPassword}
                  onChange={(e) =>
                    setPasswordData({ ...passwordData, confirmPassword: e.target.value })
                  }
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2 rounded-xl bg-white border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="pt-2">
          <button
            type="submit"
            disabled={isSaving}
            className="w-full py-3.5 px-6 rounded-2xl bg-amber-500 hover:bg-amber-600 active:scale-[0.99] text-white font-black text-sm shadow-lg shadow-amber-500/25 transition-all flex items-center justify-center gap-2"
          >
            <Save className="w-4 h-4" />
            <span>{isSaving ? text.saving : text.save}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
