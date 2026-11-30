<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <title>Purchase Request {{ $purchaseRequest->pr_no }}</title>
    <style>
        body {
            color: #1f2937;
            font-family: DejaVu Sans, sans-serif;
            font-size: 11px;
            line-height: 1.45;
        }
        h1 {
            color: #111827;
            font-size: 22px;
            margin: 0 0 4px;
        }
        h2 {
            background: #f3f4f6;
            border-bottom: 1px solid #d1d5db;
            font-size: 13px;
            margin: 20px 0 8px;
            padding: 7px;
        }
        p {
            margin: 3px 0;
        }
        table {
            border-collapse: collapse;
            width: 100%;
        }
        th, td {
            border: 1px solid #d1d5db;
            padding: 7px;
            text-align: left;
            vertical-align: top;
        }
        th {
            background: #f9fafb;
            color: #374151;
            width: 25%;
        }
        .subtitle {
            color: #6b7280;
            margin-bottom: 14px;
        }
        .multiline {
            white-space: pre-wrap;
        }
        .items th, .items td {
            font-size: 8px;
            padding: 4px;
        }
    </style>
</head>
<body>
    <h1>Purchase Request</h1>
    <p class="subtitle">Generated {{ now()->format('d M Y H:i') }}</p>

    <h2>Request information</h2>
    <table>
        <tr><th>PR No.</th><td>{{ $purchaseRequest->pr_no }}</td><th>Request date</th><td>{{ $purchaseRequest->request_date?->format('d M Y') }}</td></tr>
        <tr><th>Customer</th><td>{{ $purchaseRequest->customer->name }}</td><th>Specific date</th><td>{{ $purchaseRequest->specific_date?->format('d M Y') ?? '-' }}</td></tr>
        <tr><th>Priority</th><td>{{ $purchaseRequest->status }}</td><th>Status PR</th><td>{{ $purchaseRequest->status_pr }}</td></tr>
        <tr><th>Year</th><td>{{ $purchaseRequest->year }}</td><th>Month</th><td>{{ $purchaseRequest->month }}</td></tr>
        <tr><th>Year Month</th><td>{{ $purchaseRequest->year_month }}</td><th>Unique Code PDF</th><td>{{ $purchaseRequest->unique_code_pdf ?: '-' }}</td></tr>
    </table>

    <h2>Purchase request details</h2>
    <table class="items">
        <thead>
            <tr>
                <th>BOQ Code</th>
                <th>Project Code</th>
                <th>PART NO.</th>
                <th>Description</th>
                <th>Detail Description</th>
                <th>Dimension</th>
                <th>Material</th>
                <th>QTY</th>
                <th>Unit</th>
                <th>PR No.</th>
                <th>Note</th>
            </tr>
        </thead>
        <tbody>
            @forelse ($purchaseRequest->details as $detail)
                <tr>
                    <td>{{ $detail->boq_code }}</td>
                    <td>{{ $detail->project_code }}</td>
                    <td>{{ $detail->part_no }}</td>
                    <td>{{ $detail->description }}</td>
                    <td>{{ $detail->detail_description ?: '-' }}</td>
                    <td>{{ $detail->dimension }}</td>
                    <td>{{ $detail->material }}</td>
                    <td>{{ $detail->qty }}</td>
                    <td>{{ $detail->unit }}</td>
                    <td>{{ $purchaseRequest->pr_no }}</td>
                    <td>{{ $detail->note ?: '-' }}</td>
                </tr>
            @empty
                <tr><td colspan="11">No detail items.</td></tr>
            @endforelse
        </tbody>
    </table>

    <h2>Workflow</h2>
    <table>
        <tr><th>Review assigned to</th><td>{{ $purchaseRequest->reviewedBy?->name ?? 'Not assigned' }}</td></tr>
        <tr><th>Checked by</th><td>{{ $purchaseRequest->checkedBy?->name ?? 'Not assigned' }}</td><th>Checked</th><td>{{ $purchaseRequest->checked ? 'Yes' : 'No' }}</td></tr>
        <tr><th>Approved by</th><td>{{ $purchaseRequest->approvedBy?->name ?? 'Not assigned' }}</td><th>Approved</th><td>{{ $purchaseRequest->approved ? 'Yes' : 'No' }}</td></tr>
    </table>

    <h2>Notes and documents</h2>
    <table>
        <tr><th>Note for rejection</th><td class="multiline" colspan="3">{{ $purchaseRequest->note_for_rejection ?: '-' }}</td></tr>
        <tr><th>Note</th><td class="multiline" colspan="3">{{ $purchaseRequest->note ?: '-' }}</td></tr>
        <tr><th>Attachment</th><td colspan="3">{{ $purchaseRequest->attachment_name ?: '-' }}</td></tr>
        <tr><th>File PR</th><td colspan="3">Generated PDF</td></tr>
    </table>

    <h2>Record history</h2>
    <table>
        <tr><th>Prepared by</th><td>{{ $purchaseRequest->creator?->name ?? '-' }}</td><th>Created</th><td>{{ $purchaseRequest->created_at?->format('d M Y H:i') ?? '-' }}</td></tr>
        <tr><th>Updated by</th><td>{{ $purchaseRequest->updater?->name ?? '-' }}</td><th>Updated</th><td>{{ $purchaseRequest->updated_at?->format('d M Y H:i') ?? '-' }}</td></tr>
    </table>
</body>
</html>
