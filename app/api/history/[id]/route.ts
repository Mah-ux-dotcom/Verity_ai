import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function GET(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { data, error } = await supabase
      .from('checks')
      .select('*')
      .eq('id', params.id)
      .maybeSingle();

    if (error) {
      return NextResponse.json(
        { error: 'Failed to fetch check.' },
        { status: 500 }
      );
    }

    if (!data) {
      return NextResponse.json(
        { error: 'Check not found.' },
        { status: 404 }
      );
    }

    return NextResponse.json({ check: data });
  } catch {
    return NextResponse.json(
      { error: 'Failed to fetch check.' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { error } = await supabase
      .from('checks')
      .delete()
      .eq('id', params.id);

    if (error) {
      return NextResponse.json(
        { error: 'Failed to delete check.' },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: 'Failed to delete check.' },
      { status: 500 }
    );
  }
}
