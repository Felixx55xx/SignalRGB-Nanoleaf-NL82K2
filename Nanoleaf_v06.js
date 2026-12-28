export function Name() { return "Nanoleaf PC Screen Mirror USB v0.6"; }
export function Publisher() { return "Community / ChatGPT"; }
export function VendorId() { return 0x37FA; }
export function ProductId() { return 0x8202; }
export function Type() { return "hid"; }
var MAX_ZONES = 70;
var W = 30;
var H = 18;
var perimeter = [];
var names = [];
var positions = [];

// Clockwise perimeter starting at the top left, viewed from the front.
for (var x = 0; x < W; x++) perimeter.push([x, 0]);
for (var y = 1; y < H; y++) perimeter.push([W - 1, y]);
for (var x = W - 2; x >= 0; x--) perimeter.push([x, H - 1]);
for (var y = H - 2; y > 0; y--) perimeter.push([0, y]);
for (var i = 0; i < MAX_ZONES; i++) {
    names.push("Zone " + (i + 1));
    positions.push(perimeter[Math.floor(i * perimeter.length / MAX_ZONES)]);
}

export function Size() { return [W, H]; }
export function LedNames() { return names; }
export function LedPositions() { return positions; }

export function ControllableParameters() {
    return [
        {property:"StripStart", label:"First LED (viewed from front)", type:"combobox",
         values:["Top left","Top right","Bottom right","Bottom left"], default:"Bottom left"},
        {property:"StripDirection", label:"Strip direction (viewed from front)", type:"combobox",
         values:["Clockwise","Counterclockwise"], default:"Clockwise"},
    ];
}

var zoneCount=70, ready=false, lastSend=0, confirmed=0, previous="";
function log(message) { device.log("[NL82K2] " + message); }

function byte(v) {
    v = Number(v);
    return isFinite(v) ? Math.max(0, Math.min(255, Math.round(v))) : 0;
}

// One Nanoleaf TLV split at byte boundaries. Report ID is separate.
function reports(cmd,data) {
    var bytes=[cmd, data.length >> 8, data.length & 255].concat(data);
    var parts=[];
    for(var i=0;i<bytes.length;i+=64){
        var part=bytes.slice(i,i+64);
        while(part.length<64) part.push(0);
        parts.push(part);
    }
    return parts;
}
function decode(raw, cmd, expectedLength, reportId) {
    if (!raw || raw.length < 3) return null;
    for (var offset = 0; offset <= 1; offset++) {
        if (offset === 1 && raw[0] !== reportId) continue;
        if (raw.length < offset + 3 + expectedLength) continue;
        if (raw[offset] !== (0x80 + cmd)) continue;
        var len = (raw[offset + 1] << 8) | raw[offset + 2];
        if (len !== expectedLength) continue;
        var result = [];
        for (var j = 0; j < len; j++) result.push(raw[offset + 3 + j]);
        return result;
    }
    return null;
}


function ask(cmd,data,length){
    var parts=reports(cmd,data);
    for(var i=0;i<parts.length;i++){
        device.write([0].concat(parts[i]),65);
    }
    for(var j=0;j<3;j++){
        var raw=device.read([0],65, j===0?100:40);
        var a=decode(raw,cmd,length,0);
        if(a){
            if(a[0]!==0) throw Error("Command "+cmd+" rejected, status "+a[0]);
            return a;
        }
    }
    throw Error("No valid reply for command "+cmd+" after "+parts.length+" report(s)");
}
export function Initialize(){
    ready=false; confirmed=0; previous=""; lastSend=0; zoneCount=70;
    log("v0.6.0 | GRB | ID 0 | 64 data bytes per report");
    try {
        var z=ask(3,[],2)[1], m=ask(12,[],7);
        var model=String.fromCharCode.apply(null,m.slice(1));
        if(model!=="NL82K2" || !(z>=1 && z<=255))
            throw Error("Unexpected model or length (model='"+model+"', count="+z+")");
        if(ask(6,[],2)[1]!==1 || !ask(8,[],2)[1]) throw Error("Check strip power and brightness");
        zoneCount=z;  // send exactly as many zones as the strip reports
        log("Reported "+z+" | Sending "+zoneCount+" zones | "+Math.ceil((zoneCount*3+3)/64)+" reports per frame");
        ready=true;
    } catch(e){log("Stopped: "+e);}
}
function colors() {
    var startName = typeof StripStart === "undefined" ? "Bottom left" : StripStart;
    var directionName = typeof StripDirection === "undefined" ? "Clockwise" : StripDirection;
    var requested = 0;
    var active = requested > 0 ? Math.max(1, Math.min(zoneCount, Math.round(requested))) : zoneCount;
    var offsets = {"Top left":0, "Top right":W-1, "Bottom right":W+H-2, "Bottom left":2*W+H-3};
    var offset = offsets[startName];
    if (typeof offset !== "number") offset = offsets["Bottom left"];
    var reverse = directionName === "Counterclockwise";
    var result = [];
    for (var k = 0; k < zoneCount; k++) {
        if (k >= active) { result.push(0, 0, 0); continue; }
        var delta = Math.floor(k * perimeter.length / active);
        var p = (offset + (reverse ? -delta : delta) + perimeter.length) % perimeter.length;
        // Sample the nearest of the declared canvas LED positions.
        var best = 0;
        var dist = Infinity;
        for (var a = 0; a < positions.length; a++) {
            var dx = positions[a][0] - perimeter[p][0];
            var dy = positions[a][1] - perimeter[p][1];
            var d = dx*dx + dy*dy;
            if (d < dist) { best = a; dist = d; }
        }
        var c = device.color(positions[best][0], positions[best][1]);
        if (!c || c.length < 3) c = [0, 0, 0];
        // This strip displays the first channel as green and the second as red.
        result.push(byte(c[1]), byte(c[0]), byte(c[2]));
    }
    return result;
}

export function Validate(endpoint) { return true; }

export function Render(){
    if(!ready || Date.now()-lastSend<50)return;
    try{
        var data=colors(), key=data.join(",");
        if(key===previous && Date.now()-lastSend<1000)return;
        ask(2,data,1);
        previous=key; lastSend=Date.now();
        if(++confirmed===1)log("First "+zoneCount+"-zone frame acknowledged");
    } catch(e){ready=false;log("Stopped: "+e);}
}
export function Shutdown(){ready=false;}
export function Image(){return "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";}
