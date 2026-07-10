SET search_path TO "dopaming";

-- CreateTable
CREATE TABLE "anonymous_reactions" (
    "id" TEXT NOT NULL,
    "anonymous_id" TEXT NOT NULL,
    "recommendation_id" TEXT NOT NULL,
    "type" "ReactionType" NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "anonymous_reactions_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "anonymous_reactions_anonymous_id_recommendation_id_type_key" ON "anonymous_reactions"("anonymous_id", "recommendation_id", "type");
CREATE INDEX "anonymous_reactions_recommendation_id_type_idx" ON "anonymous_reactions"("recommendation_id", "type");

-- AddForeignKey
ALTER TABLE "anonymous_reactions" ADD CONSTRAINT "anonymous_reactions_recommendation_id_fkey" FOREIGN KEY ("recommendation_id") REFERENCES "recommendations"("id") ON DELETE CASCADE ON UPDATE CASCADE;
