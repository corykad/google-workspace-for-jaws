; Gmail for JAWS 1.1.40 â€” Accessible Inno Setup 6 Installer (JAWS 2024â€“2027)
#define MyAppName "Gmail for JAWS"
#define MyAppVersion "1.1.40"
#define MyAppPublisher "Gmail for JAWS"
#define MyAppExeName "SHORTCUTS.txt"

[Setup]
AppId={{8C4E9D2A-7B1F-4A65-9E23-4F8B1C6D9A01}
AppName={#MyAppName}
AppVersion={#MyAppVersion}
AppVerName={#MyAppName} {#MyAppVersion}
AppPublisher={#MyAppPublisher}
DefaultDirName={localappdata}\GmailForJAWS\App
DefaultGroupName={#MyAppName}
DisableDirPage=yes
DisableProgramGroupPage=yes
PrivilegesRequired=lowest
ArchitecturesInstallIn64BitMode=x64compatible
OutputDir=..\dist
OutputBaseFilename=GmailForJAWS-{#MyAppVersion}-Setup
Compression=lzma2/ultra64
SolidCompression=yes
WizardStyle=modern
UninstallDisplayName={#MyAppName} {#MyAppVersion}
CloseApplications=no
RestartApplications=no
ShowLanguageDialog=no

[Languages]
Name: "english"; MessagesFile: "compiler:Default.isl"

[Messages]
WelcomeLabel2=This will install [name/ver] for JAWS 2024, 2025, 2026, and 2027.%n%nIt compiles directly against your installed JAWS Gmail scripts and automatically backs up your original files so uninstalling restores them cleanly.%n%nPlease make sure Keyboard Shortcuts are turned ON in Gmail Settings (See all settings -> General -> Keyboard shortcuts).
FinishedLabelNoIcons=Setup has finished installing [name] on your computer.%n%nPlease restart JAWS to activate the updated Gmail scripts, and confirm Keyboard Shortcuts are turned ON in Gmail Settings.
FinishedLabel=Setup has finished installing [name] on your computer.%n%nPlease restart JAWS to activate the updated Gmail scripts, and confirm Keyboard Shortcuts are turned ON in Gmail Settings.

[Files]
Source: "..\GmailCompat.jss"; DestDir: "{app}"; Flags: ignoreversion
Source: "..\GmailStandalone.jss"; DestDir: "{app}"; Flags: ignoreversion
Source: "..\GmailActions.jss"; DestDir: "{app}"; Flags: ignoreversion
Source: "..\GmailList.jss"; DestDir: "{app}"; Flags: ignoreversion
Source: "..\GmailStandalone.jkm"; DestDir: "{app}"; Flags: ignoreversion
Source: "..\Manage-GmailStandalone.ps1"; DestDir: "{app}"; Flags: ignoreversion
Source: "..\SHORTCUTS.txt"; DestDir: "{app}"; Flags: ignoreversion
Source: "..\README.md"; DestDir: "{app}"; Flags: ignoreversion

[Icons]
Name: "{group}\Keyboard Shortcuts Guide"; Filename: "{app}\SHORTCUTS.txt"
Name: "{group}\Uninstall {#MyAppName}"; Filename: "{uninstallexe}"

[Run]
Filename: "{app}\SHORTCUTS.txt"; Description: "View the Keyboard Shortcuts Guide"; Flags: postinstall shellexec skipifsilent unchecked

[Code]
var
  JawsPage: TInputOptionWizardPage;
  DetectedVersions: array of String;
  DetectedCount: Integer;

procedure DetectInstalledJawsVersions;
var
  Candidates: array[0..3] of String;
  I: Integer;
  CompilerPath, RegTarget, ProgW64: String;
begin
  Candidates[0] := '2027';
  Candidates[1] := '2026';
  Candidates[2] := '2025';
  Candidates[3] := '2024';
  DetectedCount := 0;
  SetArrayLength(DetectedVersions, 0);
  for I := 0 to 3 do
  begin
    CompilerPath := '';
    if IsWin64 and RegQueryStringValue(HKLM64, 'SOFTWARE\Freedom Scientific\JAWS\' + Candidates[I], 'Target', RegTarget) and (RegTarget <> '') then
      CompilerPath := AddBackslash(RegTarget) + 'scompile.exe';
    if (CompilerPath = '') or (not FileExists(CompilerPath)) then
    begin
      if IsWin64 then
        CompilerPath := ExpandConstant('{commonpf64}\Freedom Scientific\JAWS\') + Candidates[I] + '\scompile.exe';
    end;
    if (CompilerPath = '') or (not FileExists(CompilerPath)) then
    begin
      ProgW64 := GetEnv('ProgramW6432');
      if ProgW64 <> '' then
        CompilerPath := AddBackslash(ProgW64) + 'Freedom Scientific\JAWS\' + Candidates[I] + '\scompile.exe';
    end;
    if (CompilerPath = '') or (not FileExists(CompilerPath)) then
      CompilerPath := ExpandConstant('{commonpf32}\Freedom Scientific\JAWS\') + Candidates[I] + '\scompile.exe';
    if FileExists(CompilerPath) then
    begin
      DetectedCount := DetectedCount + 1;
      SetArrayLength(DetectedVersions, DetectedCount);
      DetectedVersions[DetectedCount - 1] := Candidates[I];
    end;
  end;
end;

function InitializeSetup(): Boolean;
begin
  DetectInstalledJawsVersions;
  if DetectedCount = 0 then
  begin
    MsgBox(
      'No supported JAWS installation (JAWS 2024, 2025, 2026, or 2027) was found on this computer.' + #13#10 + #13#10 +
      'Please install JAWS 2024 through 2027 first, then run Gmail for JAWS Setup again.',
      mbError, MB_OK);
    Result := False;
    Exit;
  end;
  Result := True;
end;

procedure InitializeWizard;
var
  I: Integer;
begin
  JawsPage := CreateInputOptionPage(
    wpWelcome,
    'Select JAWS Versions',
    'Choose which installed JAWS versions should receive Gmail for JAWS {#MyAppVersion}.',
    'Select one or more JAWS versions below, then choose Next. Existing user Gmail scripts are backed up automatically.',
    False,
    False
  );
  for I := 0 to DetectedCount - 1 do
  begin
    JawsPage.Add('JAWS ' + DetectedVersions[I]);
    JawsPage.Values[I] := True;
  end;
end;

function NextButtonClick(CurPageID: Integer): Boolean;
var
  I: Integer;
  AnySelected: Boolean;
begin
  Result := True;
  if CurPageID = JawsPage.ID then
  begin
    AnySelected := False;
    for I := 0 to DetectedCount - 1 do
    begin
      if JawsPage.Values[I] then
      begin
        AnySelected := True;
        Break;
      end;
    end;
    if not AnySelected then
    begin
      MsgBox('Please select at least one JAWS version to install Gmail for JAWS into.', mbError, MB_OK);
      Result := False;
    end;
  end;
end;

function UpdateReadyMemo(Space, NewLine, MemoUserInfoInfo, MemoDirInfo, MemoTypeInfo, MemoComponentsInfo, MemoGroupInfo, MemoTasksInfo: String): String;
var
  I: Integer;
  S: String;
begin
  S := 'Selected JAWS versions:' + NewLine;
  for I := 0 to DetectedCount - 1 do
  begin
    if JawsPage.Values[I] then
      S := S + Space + 'JAWS ' + DetectedVersions[I] + NewLine;
  end;
  S := S + NewLine + 'Application files folder:' + NewLine + Space + ExpandConstant('{app}') + NewLine;
  S := S + NewLine + 'Backups & uninstall receipts:' + NewLine + Space + ExpandConstant('{localappdata}\GmailForJAWS\Standalone');
  Result := S;
end;

procedure CurStepChanged(CurStep: TSetupStep);
var
  I, ResultCode: Integer;
  SelectedCsv, PsExe, ScriptPath, LogPath, CmdParams, LogText: String;
  LogLines: TArrayOfString;
begin
  if CurStep = ssPostInstall then
  begin
    SelectedCsv := '';
    for I := 0 to DetectedCount - 1 do
    begin
      if JawsPage.Values[I] then
      begin
        if SelectedCsv <> '' then SelectedCsv := SelectedCsv + ',';
        SelectedCsv := SelectedCsv + DetectedVersions[I];
      end;
    end;
    if SelectedCsv = '' then Exit;

    PsExe := ExpandConstant('{sys}\WindowsPowerShell\v1.0\powershell.exe');
    ScriptPath := ExpandConstant('{app}\Manage-GmailStandalone.ps1');
    LogPath := ExpandConstant('{localappdata}\GmailForJAWS\install.log');
    ForceDirectories(ExtractFileDir(LogPath));
    CmdParams :=
      '-NoProfile -ExecutionPolicy Bypass -Command "try { & ''' + ScriptPath +
      ''' -Mode InstallOrUpdate -JawsVersion ''' + SelectedCsv +
      ''' -Force *>&1 | Out-File -FilePath ''' + LogPath + ''' -Encoding UTF8; exit 0 } catch { ($_ | Out-String) | Out-File -FilePath ''' +
      LogPath + ''' -Append -Encoding UTF8; exit 1 }"';

    if (not Exec(PsExe, CmdParams, ExpandConstant('{app}'), SW_HIDE, ewWaitUntilTerminated, ResultCode)) or (ResultCode <> 0) then
    begin
      LogText := '';
      if FileExists(LogPath) and LoadStringsFromFile(LogPath, LogLines) then
      begin
        for I := 0 to GetArrayLength(LogLines) - 1 do
          LogText := LogText + LogLines[I] + #13#10;
      end;
      MsgBox(
        'Gmail for JAWS could not compile or install scripts for all selected JAWS versions.' + #13#10 + #13#10 +
        'Details (saved to ' + LogPath + '):' + #13#10 + LogText,
        mbError, MB_OK);
      Abort;
    end;
  end;
end;

procedure CurUninstallStepChanged(CurUninstallStep: TUninstallStep);
var
  ResultCode: Integer;
  PsExe, ScriptPath, LogPath, CmdParams: String;
begin
  if CurUninstallStep = usUninstall then
  begin
    ScriptPath := ExpandConstant('{app}\Manage-GmailStandalone.ps1');
    if FileExists(ScriptPath) then
    begin
      PsExe := ExpandConstant('{sys}\WindowsPowerShell\v1.0\powershell.exe');
      LogPath := ExpandConstant('{localappdata}\GmailForJAWS\uninstall.log');
      ForceDirectories(ExtractFileDir(LogPath));
      CmdParams :=
        '-NoProfile -ExecutionPolicy Bypass -Command "try { & ''' + ScriptPath +
        ''' -Mode Restore -All -Force *>&1 | Out-File -FilePath ''' + LogPath + ''' -Encoding UTF8; exit 0 } catch { ($_ | Out-String) | Out-File -FilePath ''' +
        LogPath + ''' -Append -Encoding UTF8; exit 1 }"';
      Exec(PsExe, CmdParams, ExpandConstant('{app}'), SW_HIDE, ewWaitUntilTerminated, ResultCode);
    end;
  end;
end;
