# Usuwa zadanie synchronizacji z Harmonogramu zadan (pliki zostaja).
Unregister-ScheduledTask -TaskName 'Grazka - synchronizacja sklepu' -Confirm:$false
Write-Host 'Synchronizacja wyłączona.'
Read-Host 'Enter, aby zamknąć'
