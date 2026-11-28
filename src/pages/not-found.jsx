import { Link } from "react-router-dom";
import { Compass, House } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { seoNoindex } from "@/lib/seo";
import { useSeo } from "@/lib/use-seo";

export function NotFound() {
  useSeo(seoNoindex(window.location.pathname, "Page not found"));
  return (
    <div className="mx-auto max-w-xl pt-10" data-testid="not-found-page">
      <Card>
        <CardContent className="flex flex-col items-center gap-3 p-10 text-center">
          <Compass className="h-10 w-10 text-muted-foreground" weight="duotone" />
          <div className="font-heading text-lg font-semibold">Page not found</div>
          <p className="text-sm text-muted-foreground">That page doesn't exist. Head back home to keep learning.</p>
          <Button variant="outline" asChild>
            <Link to="/">
              <House className="h-4 w-4" /> Go home
            </Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
