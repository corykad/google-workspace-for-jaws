; Standalone laboratory witness, loaded through myExtensions on the disposable fixture.
; No event overrides, key bindings or mail commands. Only the observations go to disk.
globals
    int giGfjWitnessSerial,
    int giGfjWitnessPhase,
    int giGfjWitnessHeld,
    int giGfjWitnessOpened,
    int giGfjWitnessIssued,
    handle ghGfjWitnessOrigin,
    handle ghGfjWitnessBrowser,
    string gsGfjWitnessUrl,
    string gsGfjWitnessMarker,
    string gsGfjWitnessEvents

void function GfjWitnessEvent(string label)
gsGfjWitnessEvents = gsGfjWitnessEvents + " " + label
IniWriteString("Witness", "Events", gsGfjWitnessEvents,
    GetEnvironmentVariable("TEMP") + "\\gfj-rv-witness.ini", 1)
endFunction

int function GfjWitnessAtOrigin()
return GetActiveConfiguration(1) == "Gmail" && GetFocus() == ghGfjWitnessOrigin &&
    GetAppMainWindow(GetFocus()) == ghGfjWitnessBrowser && GetDocumentPath() == gsGfjWitnessUrl
endFunction

void function GfjWitnessReceive()
if giGfjWitnessPhase != 2
    GfjWitnessEvent("no-grant")
    return
endIf
giGfjWitnessPhase = 0
if GetTickCount() - giGfjWitnessIssued > 3000 || !GfjWitnessAtOrigin()
    GfjWitnessEvent("origin-or-expiry-rejected")
    return
endIf
GfjWitnessEvent("receipt-claimed")
endFunction

void function GfjWitnessObserveReturn()
; This control deliberately leaves a genuine grant pending for a late receiver.
if GfjWitnessAtOrigin() GfjWitnessEvent("control-returned") endIf
endFunction

void function GfjWitnessSelect(int serial)
if giGfjWitnessPhase != 1 || serial != giGfjWitnessSerial
    GfjWitnessEvent("no-matching-session")
    return
endIf
if StringLower(GetScriptFileName(1)) != "resultsviewer.jsb" ||
    !UserBufferIsActiveResultsViewer() || UserBufferWindowName() != gsGfjWitnessMarker
    GfjWitnessEvent("viewer-rejected-" + GetScriptFileName(1) + "-" +
        IntToString(UserBufferIsActiveResultsViewer()) + "-" +
        IntToString(UserBufferWindowName() == gsGfjWitnessMarker))
    return
endIf
if GetTickCount() - giGfjWitnessOpened > 120000
    giGfjWitnessPhase = 0
    GfjWitnessEvent("expired-reader")
    return
endIf
giGfjWitnessPhase = 2
giGfjWitnessIssued = GetTickCount()
GfjWitnessEvent("viewer-selected")
var string receiver = "GfjWitnessReceive"
if giGfjWitnessHeld receiver = "GfjWitnessObserveReturn" endIf
if !SetFocusToWindowAndScheduleFunction(ghGfjWitnessOrigin, receiver, 3000)
    giGfjWitnessPhase = 0
    GfjWitnessEvent("transfer-failed")
endIf
endFunction

void function GfjWitnessOpen(int held)
; Run only from a separately verified disposable Gmail message.
if GetActiveConfiguration(1) != "Gmail" || UserBufferIsActiveResultsViewer() || UserBufferIsActive() return endIf
giGfjWitnessPhase = 0
ghGfjWitnessOrigin = GetFocus()
ghGfjWitnessBrowser = GetAppMainWindow(ghGfjWitnessOrigin)
gsGfjWitnessUrl = GetDocumentPath()
if StringContains(gsGfjWitnessUrl, "https://mail.google.com/mail/u/") != 1 return endIf
giGfjWitnessSerial = giGfjWitnessSerial + 1
gsGfjWitnessMarker = "Gfj witness " + IntToString(giGfjWitnessSerial)
giGfjWitnessOpened = GetTickCount()
giGfjWitnessHeld = held
gsGfjWitnessEvents = ""
giGfjWitnessPhase = 1
GfjWitnessEvent("opened-" + IntToString(giGfjWitnessSerial))
UserBufferClearResultsViewer()
UpdateResultsViewerTitle("Gmail authorization witness")
UserBufferAddTextResultsViewer("Check original reader",
    "GfjWitnessSelect(" + IntToString(giGfjWitnessSerial) + ")", "Check original reader")
if !UserBufferActivateEx(gsGfjWitnessMarker, "Gfj witness", 0, 0)
    giGfjWitnessPhase = 0
    GfjWitnessEvent("open-failed")
endIf
endFunction
