import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
// import { Textarea } from '@/components/ui/textarea'; 
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { authService } from '@/services/authService';
import { useAuthStore } from '@/store/useAuthStore';
import { toast } from '@/hooks/use-toast';
import { Loader2, Upload, User } from 'lucide-react';
import { BASE_URL } from '@/services/apiClient';

const Profile = () => {
  const { user, setUser } = useAuthStore();
  const [isLoading, setIsLoading] = useState(false);
  // isImageLoading tidak digunakan dalam kode, bisa dihapus jika tidak diperlukan
  // const [isImageLoading, setIsImageLoading] = useState(false); 
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    profileUrl: ''
  });
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>('');

  useEffect(() => {
    if (user) {
      const profileUrl = user.profile_url || (user as any).profile_url || (user as any).profile_image || (user as any).profileUrl || '';
      setFormData({
        name: user.name || '',
        email: user.email || (user as any).Email || '',
        profileUrl: profileUrl
      });
      setImagePreview(profileUrl);
    }
  }, [user]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedImage(file);

      // Buat pratinjau
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // --- Perubahan ada di sini: Fungsi handleSubmit baru ---
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const formDataToSend = new FormData();
      formDataToSend.append('name', formData.name);

      if (selectedImage) {
        formDataToSend.append('profile_image', selectedImage);
      }

      const updatedProfile = await authService.updateProfile(formDataToSend);

      // Merge results to keep email, created_at, role, etc if backend only returns partial data
      if (user) {
        setUser({ ...user, ...updatedProfile });
      } else {
        setUser(updatedProfile);
      }

      toast({
        title: "Berhasil",
        description: "Profil berhasil diperbarui",
      });

      // Reset selected image after successful upload
      setSelectedImage(null);
    } catch (error) {
      console.error('Gagal memperbarui profil:', error);
      toast({
        title: "Error",
        description: "Gagal memperbarui profil",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };
  // --- Akhir dari perubahan pada handleSubmit ---

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const getFullImageUrl = (url: string) => {
    if (!url) return '';

    // If it's a data URL, return as is
    if (url.startsWith('data:')) return url;

    // Handle cases where backend returns absolute URLs with different IPs/domains
    // e.g. "10.0.2.2/uploads/..." or "http://education.perpusatakaan/uploads/..."
    let path = url;

    if (url.includes('/uploads/')) {
      // Extract everything from /uploads/ onwards
      path = url.substring(url.indexOf('/uploads/'));
    } else if (url.startsWith('http')) {
      try {
        const parsedUrl = new URL(url);
        path = parsedUrl.pathname + parsedUrl.search;
      } catch (e) {
        // Fallback
      }
    }

    // Prepend BASE_URL
    const cleanBase = BASE_URL.endsWith('/') ? BASE_URL.slice(0, -1) : BASE_URL;
    const cleanPath = path.startsWith('/') ? path : `/${path}`;
    return `${cleanBase}${cleanPath}`;
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-3xl font-bold">Profil</h1>

      <Card>
        <CardHeader>
          <CardTitle>Informasi Pribadi</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Bagian Gambar Profil */}
            <div className="flex flex-col items-center space-y-4">
              <Avatar className="h-24 w-24">
                <AvatarImage src={getFullImageUrl(imagePreview)} alt={formData.name} />
                <AvatarFallback className="text-lg">
                  {formData.name ? getInitials(formData.name) : <User className="h-12 w-12" />}
                </AvatarFallback>
              </Avatar>

              <div className="flex flex-col items-center space-y-2">
                <Label htmlFor="profile-image" className="cursor-pointer">
                  <div className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors">
                    <Upload className="h-4 w-4" />
                    <span>Unggah Foto</span>
                  </div>
                </Label>
                <Input
                  id="profile-image"
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                />
                <p className="text-xs text-muted-foreground text-center">
                  Rekomendasi: Gambar persegi, minimal 200x200px
                </p>
              </div>
            </div>

            {/* Kolom Formulir */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Nama</Label>
                <Input
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="Masukkan nama lengkap Anda"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  disabled
                  className="bg-muted"
                />
                <p className="text-xs text-muted-foreground">
                  Email tidak dapat diubah
                </p>
              </div>
            </div>

            <Button
              type="submit"
              className="w-full bg-green-600 hover:bg-green-700"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Memproses...
                </>
              ) : (
                'Perbarui Profil'
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Informasi Akun */}
      <Card>
        <CardHeader>
          <CardTitle>Informasi Akun</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label className="text-sm font-medium text-muted-foreground">Peran</Label>
              <p className="mt-1 text-sm font-medium capitalize">
                {user?.role || "Pengguna"}
              </p>
            </div>

            <div>
              <Label className="text-sm font-medium text-muted-foreground">Anggota Sejak</Label>
              <p className="mt-1 text-sm">
                {(() => {
                  const dateStr = user?.created_at || (user as any).CreatedAt || (user as any).createdAt;
                  return dateStr ? new Date(dateStr).toLocaleDateString('id-ID', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric'
                  }) : 'N/A';
                })()}
              </p>
            </div>
          </div>

          {user?.class && (
            <div>
              <Label className="text-sm font-medium text-muted-foreground">Kelas</Label>
              <p className="mt-1 text-sm">
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300">
                  {user.class}
                </span>
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default Profile;