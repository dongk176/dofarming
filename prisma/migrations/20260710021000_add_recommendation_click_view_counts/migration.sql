SET search_path TO "dopaming";

ALTER TABLE "recommendations"
ADD COLUMN "source_click_count" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN "view_count" INTEGER NOT NULL DEFAULT 0;

CREATE INDEX "recommendations_source_click_count_idx" ON "recommendations"("source_click_count");
CREATE INDEX "recommendations_view_count_idx" ON "recommendations"("view_count");
