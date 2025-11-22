'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useWallet } from '@/contexts/wallet-context';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Trash2 } from 'lucide-react';

export default function AdminPage() {
  const { images, addImage, deleteImage } = useWallet();
  const [newImageUrl, setNewImageUrl] = useState('');
  const [newImageTitle, setNewImageTitle] = useState('');
  const { toast } = useToast();

  const handleAddImage = () => {
    if (newImageUrl && newImageTitle) {
      addImage({ url: newImageUrl, title: newImageTitle });
      toast({ title: 'Image Added', description: 'The new image is now in the rotation.' });
      setNewImageUrl('');
      setNewImageTitle('');
    } else {
      toast({ title: 'Error', description: 'Please provide both an image URL and a title.', variant: 'destructive' });
    }
  };

  return (
    <div className="container mx-auto p-4 md:p-8">
      <h1 className="text-4xl font-headline font-bold mb-8">Admin Panel</h1>
      <div className="grid gap-8 md:grid-cols-3">
        <div className="md:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle>Add New Image</CardTitle>
              <CardDescription>Add an image to the voting rotation.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="imageUrl">Image URL</Label>
                <Input
                  id="imageUrl"
                  value={newImageUrl}
                  onChange={(e) => setNewImageUrl(e.target.value)}
                  placeholder="https://picsum.photos/..."
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="imageTitle">Image Title/Description</Label>
                <Input
                  id="imageTitle"
                  value={newImageTitle}
                  onChange={(e) => setNewImageTitle(e.target.value)}
                  placeholder="e.g., A beautiful landscape"
                />
              </div>
            </CardContent>
            <CardFooter>
              <Button onClick={handleAddImage}>Add Image</Button>
            </CardFooter>
          </Card>
        </div>
        <div className="md:col-span-2">
           <Card>
            <CardHeader>
              <CardTitle>Image Rotation</CardTitle>
              <CardDescription>There are {images.length} images in the current rotation.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {images.map((image) => (
                <div key={image.id} className="flex items-center gap-4 p-2 rounded-lg border">
                   <div className="relative h-16 w-16 rounded-md overflow-hidden flex-shrink-0">
                    <Image src={image.url} alt={image.title} layout="fill" objectFit="cover" data-ai-hint="various images" />
                  </div>
                  <p className="flex-grow text-sm font-medium">{image.title}</p>
                  <Button variant="ghost" size="icon" onClick={() => deleteImage(image.id)}>
                    <Trash2 className="h-4 w-4 text-destructive" />
                    <span className="sr-only">Delete</span>
                  </Button>
                </div>
              ))}
              {images.length === 0 && <p className="text-center text-muted-foreground p-8">No images in rotation. Add one!</p>}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
