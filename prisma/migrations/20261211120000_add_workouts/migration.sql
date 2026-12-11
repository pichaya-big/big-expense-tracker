-- CreateTable
CREATE TABLE "Workout" (
    "id" SERIAL NOT NULL,
    "occurredAt" DATE NOT NULL,
    "activity" TEXT NOT NULL,
    "durationMin" INTEGER NOT NULL,
    "distanceKm" DECIMAL(6,2),
    "note" TEXT NOT NULL DEFAULT '',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Workout_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Workout_occurredAt_idx" ON "Workout"("occurredAt");

