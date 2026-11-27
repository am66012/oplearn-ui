import { Link } from "react-router-dom";
import { Hourglass, MapTrifold } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PageTitle } from "@/components/layout/page-title";
import { roadmapPath } from "@/content/curriculum";

export function ComingSoon({ phase, topic }) {
  return (
    <div className="mx-auto max-w-3xl space-y-6" data-testid="coming-soon-page">
      <PageTitle icon={Hourglass} title={topic.title} subtitle={`Phase ${phase.number} · ${phase.title}`} />
      <Card>
        <CardContent className="flex flex-col items-center gap-3 p-10 text-center">
          <Hourglass className="h-10 w-10 text-muted-foreground" weight="duotone" />
          <div className="font-heading text-lg font-semibold">This lesson is on the way</div>
          <p className="max-w-md text-sm text-muted-foreground">
            We're turning the class notes for this topic into an interactive lesson. Meanwhile, start with what's ready.
          </p>
          <Button variant="outline" asChild>
            <Link to={roadmapPath(phase.pathId, phase.id)}>
              <MapTrifold className="h-4 w-4" /> View roadmap
            </Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
