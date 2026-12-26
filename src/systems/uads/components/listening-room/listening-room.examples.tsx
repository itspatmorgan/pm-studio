import { useState } from 'react';
import { ChoosingARecord, ListeningRoom, MixingTheRoom, RoomLayers, type RecordId } from './';

export const WithItsRecords = () => {
  const [record, setRecord] = useState<RecordId | null>(null);
  return <div className="w-full max-w-[773px]"><ListeningRoom record={record} onRecord={setRecord} /></div>;
};

export const CloserLooks = () => (
  <div className="grid w-full max-w-[773px] grid-cols-3 gap-5">
    <ChoosingARecord />
    <RoomLayers />
    <MixingTheRoom />
  </div>
);
