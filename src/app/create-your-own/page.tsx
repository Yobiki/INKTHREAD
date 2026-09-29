import React from 'react';
import { db } from '../../lib/db/data-store';
import DesignerStudio from '../../components/designer/designer-studio';

export const dynamic = 'force-dynamic';

export default async function CreateYourOwnPage({
  searchParams,
}: {
  searchParams: { designId?: string };
}) {
  const blankTees = await db.getBlankTees();
  const pricingConfig = await db.getPricingConfig();

  let initialSavedDesign = null;
  if (searchParams.designId) {
    initialSavedDesign = await db.getSavedDesign(searchParams.designId);
  }

  return (
    <div className="min-h-screen bg-[#FAF7F0] py-6">
      <DesignerStudio
        initialBlankTees={blankTees}
        pricingConfig={pricingConfig}
        initialSavedDesign={initialSavedDesign}
      />
    </div>
  );
}
