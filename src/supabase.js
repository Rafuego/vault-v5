import { createClient } from '@supabase/supabase-js';
import { useState, useEffect } from 'react';

// Initialize Supabase client
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://roqjozdwwqaakrxvbpfv.supabase.co';
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJvcWpvemR3d3FhYWtyeHZicGZ2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njg5NDMyMzcsImV4cCI6MjA4NDUxOTIzN30.ErHCerFyUhoRKJ8HMPzAnnIrsclmmF7l__4wB6JJ3bI';

export const supabase = createClient(supabaseUrl, supabaseKey);

// Hook for collections
export function useCollections(projectType) {
  const [collections, setCollections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchCollections = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('collections')
      .select('*')
      .eq('project_type', projectType)
      .order('created_at', { ascending: false });

    if (error) {
      setError(error);
      console.error('Error fetching collections:', error);
    } else {
      setCollections(data || []);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchCollections();
  }, [projectType]);

  const createCollection = async (collection) => {
    const { data, error } = await supabase
      .from('collections')
      .insert([{ ...collection, project_type: projectType }])
      .select()
      .single();

    if (error) {
      setError(error);
      console.error('Error creating collection:', error);
      return null;
    }

    setCollections(prev => [data, ...prev]);
    return data;
  };

  const deleteCollection = async (id) => {
    const { error } = await supabase
      .from('collections')
      .delete()
      .eq('id', id);

    if (error) {
      setError(error);
      console.error('Error deleting collection:', error);
      return false;
    }

    setCollections(prev => prev.filter(c => c.id !== id));
    return true;
  };

  const updateCollection = async (id, updates) => {
    const { data, error } = await supabase
      .from('collections')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      setError(error);
      console.error('Error updating collection:', error);
      return null;
    }

    setCollections(prev => prev.map(c => c.id === id ? data : c));
    return data;
  };

  return { collections, loading, error, createCollection, deleteCollection, updateCollection, refetch: fetchCollections };
}

// Hook for reference items
export function useReferenceItems(collectionId) {
  const [references, setReferences] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchReferences = async () => {
    if (!collectionId) {
      setReferences([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const { data, error } = await supabase
      .from('reference_items')
      .select('*')
      .eq('collection_id', collectionId)
      .order('uploaded_at', { ascending: false });

    if (error) {
      setError(error);
      console.error('Error fetching references:', error);
    } else {
      setReferences(data || []);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchReferences();
  }, [collectionId]);

  const addReference = async (reference) => {
    const { data, error } = await supabase
      .from('reference_items')
      .insert([{ ...reference, collection_id: collectionId }])
      .select()
      .single();

    if (error) {
      setError(error);
      console.error('Error adding reference:', error);
      return null;
    }

    setReferences(prev => [data, ...prev]);
    return data;
  };

  const deleteReference = async (id) => {
    const { error } = await supabase
      .from('reference_items')
      .delete()
      .eq('id', id);

    if (error) {
      setError(error);
      console.error('Error deleting reference:', error);
      return false;
    }

    setReferences(prev => prev.filter(r => r.id !== id));
    return true;
  };

  const updateReference = async (id, updates) => {
    const { data, error } = await supabase
      .from('reference_items')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      setError(error);
      console.error('Error updating reference:', error);
      return null;
    }

    setReferences(prev => prev.map(r => r.id === id ? data : r));
    return data;
  };

  return { references, loading, error, addReference, deleteReference, updateReference, refetch: fetchReferences };
}

// Upload file to Supabase Storage
export async function uploadFile(file, bucket = 'references') {
  console.log('Starting upload for:', file.name, 'to bucket:', bucket);
  
  const fileExt = file.name.split('.').pop();
  const fileName = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}.${fileExt}`;

  console.log('Generated filename:', fileName);

  const { data, error } = await supabase.storage
    .from(bucket)
    .upload(fileName, file, {
      cacheControl: '3600',
      upsert: false
    });

  if (error) {
    console.error('Upload error:', error);
    alert(`Upload failed: ${error.message}`);
    return null;
  }

  console.log('Upload successful:', data);

  // Get public URL
  const { data: { publicUrl } } = supabase.storage
    .from(bucket)
    .getPublicUrl(fileName);

  return publicUrl;
}
