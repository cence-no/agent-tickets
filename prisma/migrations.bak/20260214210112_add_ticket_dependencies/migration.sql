-- CreateTable
CREATE TABLE "TicketDependency" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "ticketId" INTEGER NOT NULL,
    "dependentOnId" INTEGER NOT NULL,
    CONSTRAINT "TicketDependency_ticketId_fkey" FOREIGN KEY ("ticketId") REFERENCES "Ticket" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "TicketDependency_dependentOnId_fkey" FOREIGN KEY ("dependentOnId") REFERENCES "Ticket" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "TicketDependency_ticketId_dependentOnId_key" ON "TicketDependency"("ticketId", "dependentOnId");
