Set shell = CreateObject("WScript.Shell")
Set fso = CreateObject("Scripting.FileSystemObject")
appDir = fso.GetParentFolderName(WScript.ScriptFullName)

' Check if server is already responding on localhost:3456
Function IsServerRunning()
  On Error Resume Next
  Dim http
  Set http = CreateObject("MSXML2.XMLHTTP")
  http.Open "GET", "http://localhost:3456/api/health", False
  http.Send
  If Err.Number = 0 And http.Status = 200 Then
    IsServerRunning = True
  Else
    IsServerRunning = False
  End If
  On Error GoTo 0
End Function

If Not IsServerRunning() Then
  shell.CurrentDirectory = appDir
  shell.Run """C:\Program Files\nodejs\node.exe"" """ & appDir & "\server.js""", 0, False
  ' Wait up to ~5 seconds for server to come up
  Dim i
  For i = 1 To 10
    WScript.Sleep 500
    If IsServerRunning() Then Exit For
  Next
End If

' Open in default browser (app window if Edge/Chrome available, else normal tab)
shell.Run "http://localhost:3456", 1, False
