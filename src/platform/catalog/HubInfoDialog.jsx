export default function HubInfoDialog() {
  return (
      <dialog className="hub-info-dialog" id="hubInfoDialog" aria-labelledby="hubInfoTitle">
        <div className="hub-info-body"><h2 id="hubInfoTitle" /><p id="hubInfoText" /><button type="button" className="hub-action hub-wide" id="hubInfoClose">Close</button></div>
      </dialog>
  );
}
