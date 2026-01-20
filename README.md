# Vault by Symphony

A visual reference library for creative teams. Organize brand assets, website inspiration, product designs, and presentation materials in a beautiful masonry layout.

![Vault Screenshot](https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200)

## Features

- **Project Types**: Organize by Brand, Website, Product, or Decks
- **Collections**: Group related references with descriptions and tags
- **Masonry Layout**: Pinterest-style grid with natural aspect ratios
- **Multi-format Support**: Images, PDFs, Videos, Animations (JSON)
- **Age Indicators**: Visual freshness tracking for references
- **Warm Editorial Aesthetic**: Symphony brand colors and typography

## Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

## Deployment

### 1. Supabase Setup

Create a new Supabase project and run this SQL:

```sql
-- Collections table
CREATE TABLE collections (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  project_type TEXT NOT NULL CHECK (project_type IN ('brand', 'website', 'product', 'decks')),
  title TEXT NOT NULL,
  description TEXT,
  tags TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- References table
CREATE TABLE references (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  collection_id UUID REFERENCES collections(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('image', 'video', 'pdf', 'animation')),
  name TEXT NOT NULL,
  url TEXT NOT NULL,
  notes TEXT,
  aspect_ratio DECIMAL(4,2) DEFAULT 1.33,
  uploaded_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE references ENABLE ROW LEVEL SECURITY;

-- Public read/write policies (adjust for your auth needs)
CREATE POLICY "Allow all" ON collections FOR ALL USING (true);
CREATE POLICY "Allow all" ON references FOR ALL USING (true);
```

Create a storage bucket called `references` for file uploads.

### 2. Environment Variables

Copy `.env.example` to `.env` and add your Supabase credentials:

```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

### 3. Deploy to Vercel

1. Push to GitHub
2. Import repo in Vercel
3. Add environment variables
4. Deploy!

## Tech Stack

- React 18
- Vite 5
- Tailwind CSS
- Supabase (Database + Storage)

## License

Internal use only - Symphony Studio
