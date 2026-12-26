import { useState } from 'react';
import { ListeningRoom, RecordFlight, RoomLayers, RoomParts, type RecordId } from './';

export const WithItsRecords = () => {
  const [record, setRecord] = useState<RecordId | null>(null);
  return <div className="w-full max-w-[773px]"><ListeningRoom record={record} onRecord={setRecord} /></div>;
};

export const CloserLooks = () => {
  const [part, setPart] = useState(0);
  return (
    <div className="grid w-full max-w-[773px] grid-cols-3 gap-5">
      <RecordFlight />
      <RoomParts part={part} onPart={setPart} />
      <RoomLayers />
    </div>
  );
};
