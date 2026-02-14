import { useEffect, useRef, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useGetAllIssues, type CivicIssue } from '../hooks/useQueries';
import { MapPin, Loader2 } from 'lucide-react';

export function MapView() {
  const { data: issues, isLoading } = useGetAllIssues();
  const [selectedIssue, setSelectedIssue] = useState<CivicIssue | null>(null);
  const mapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!mapRef.current || !issues || issues.length === 0) return;

    // Simple map visualization using canvas
    const canvas = document.createElement('canvas');
    canvas.width = mapRef.current.clientWidth;
    canvas.height = 400;
    canvas.className = 'w-full rounded-lg border';
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear previous content
    mapRef.current.innerHTML = '';
    mapRef.current.appendChild(canvas);

    // Draw background
    ctx.fillStyle = 'oklch(var(--muted))';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Find bounds
    const lats = issues.map(i => i.latitude);
    const lngs = issues.map(i => i.longitude);
    const minLat = Math.min(...lats);
    const maxLat = Math.max(...lats);
    const minLng = Math.min(...lngs);
    const maxLng = Math.max(...lngs);

    const latRange = maxLat - minLat || 1;
    const lngRange = maxLng - minLng || 1;

    // Draw issues as markers
    issues.forEach((issue) => {
      const x = ((issue.longitude - minLng) / lngRange) * (canvas.width - 40) + 20;
      const y = canvas.height - (((issue.latitude - minLat) / latRange) * (canvas.height - 40) + 20);

      // Draw marker
      ctx.fillStyle = issue.status === 'resolved' ? 'oklch(var(--primary))' : 'oklch(var(--destructive))';
      ctx.beginPath();
      ctx.arc(x, y, 8, 0, Math.PI * 2);
      ctx.fill();
      
      // Draw border
      ctx.strokeStyle = 'oklch(var(--background))';
      ctx.lineWidth = 2;
      ctx.stroke();
    });

    // Add click handler
    canvas.addEventListener('click', (e) => {
      const rect = canvas.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const clickY = e.clientY - rect.top;

      // Find closest issue
      let closest: CivicIssue | null = null;
      let minDist = Infinity;

      issues.forEach((issue) => {
        const x = ((issue.longitude - minLng) / lngRange) * (canvas.width - 40) + 20;
        const y = canvas.height - (((issue.latitude - minLat) / latRange) * (canvas.height - 40) + 20);
        const dist = Math.sqrt((clickX - x) ** 2 + (clickY - y) ** 2);

        if (dist < 15 && dist < minDist) {
          minDist = dist;
          closest = issue;
        }
      });

      setSelectedIssue(closest);
    });

  }, [issues]);

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <h2 className="text-3xl font-bold mb-6">Issue Map</h2>
        <Card>
          <CardContent className="py-12 flex items-center justify-center">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h2 className="text-3xl font-bold mb-2">Issue Map</h2>
        <p className="text-muted-foreground">
          Visual representation of reported issues in your area
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Map View</CardTitle>
              <CardDescription>Click on markers to view issue details</CardDescription>
            </CardHeader>
            <CardContent>
              {!issues || issues.length === 0 ? (
                <div className="py-12 text-center">
                  <MapPin className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                  <p className="text-muted-foreground">No issues to display on map</p>
                </div>
              ) : (
                <div ref={mapRef} className="min-h-[400px]" />
              )}
            </CardContent>
          </Card>
        </div>

        <div>
          <Card>
            <CardHeader>
              <CardTitle>Issue Details</CardTitle>
            </CardHeader>
            <CardContent>
              {selectedIssue ? (
                <div className="space-y-4">
                  <div>
                    <h3 className="font-semibold mb-1">{selectedIssue.title}</h3>
                    <Badge variant={selectedIssue.status === 'resolved' ? 'default' : 'secondary'}>
                      {selectedIssue.status}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">{selectedIssue.description}</p>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-muted-foreground" />
                      <span className="text-muted-foreground">
                        {selectedIssue.latitude.toFixed(4)}, {selectedIssue.longitude.toFixed(4)}
                      </span>
                    </div>
                    <div>
                      <Badge variant="outline">{selectedIssue.category}</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Reported: {new Date(Number(selectedIssue.timestamp) / 1000000).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground text-center py-8">
                  Select an issue on the map to view details
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
