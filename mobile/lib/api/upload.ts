import { supabase } from '../supabase';

// ---- Upload API ----
export const uploadApi = {
  uploadFile: async (bucket: string, path: string, file: Blob) => {
    const { error } = await supabase.storage
      .from(bucket)
      .upload(path, file, { upsert: true });
    if (error) throw error;
    const { data: { publicUrl } } = supabase.storage
      .from(bucket)
      .getPublicUrl(path);
    return publicUrl;
  },

  uploadAvatar: async (userId: string, file: Blob) => {
    const path = `${userId}/avatar.jpg`;
    const { error } = await supabase.storage
      .from('uploads')
      .upload(path, file, { contentType: 'image/jpeg', upsert: true });
    if (error) throw error;
    const { data: { publicUrl } } = supabase.storage
      .from('uploads')
      .getPublicUrl(path);
    return publicUrl;
  },
};